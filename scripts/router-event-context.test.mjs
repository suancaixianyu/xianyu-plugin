import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Router } from "alemonjs";
import { createTestApp } from "alemonjs/testing";
import plugin from "../lib/index.js";
import { gameRegistry } from "../lib/services/game-registry.js";
import { gamePools } from "../lib/services/game-pools.js";
import { boardRooms } from "../lib/services/game-room.js";
import { gameSession } from "../lib/services/game-session.js";
import { xianyuGameExpose } from "../lib/expose/index.js";

const setup = async (t) => {
  const app = createTestApp({ config: { processor: { repeated_user_time: 0 } } });
  t.after(() => app.dispose());
  await app.mount(plugin);
  const passed = [];
  const observer = Router.create();
  observer.res({ events: ["message.create", "private.message.create"] }, async () => ({
    default: async (event) => { passed.push(event.MessageText); },
  }));
  await app.mount({ response: observer.define }, {}, "downstream");
  let id = 0;
  const send = async (MessageText, UserId = "one", IsPrivate = false, ChannelId = "group", kind = "message.create") => {
    const result = await app.dispatch({
      name: IsPrivate ? "private." + kind : kind,
      Platform: "onebot", UserId, UserName: UserId, IsPrivate, ChannelId,
      MessageText, MessageId: String(++id),
    });
    assert.deepEqual(result.errors, []);
    return result.messages.map((m) => m.nodes.some(n=>n.type==="Image") && !m.text ? "[图片]" : m.text);
  };
  return { send, passed };
};

test("群聊和私聊中的通用指令与普通消息继续交给下游", async (t) => {
  const { send, passed } = await setup(t);
  for (const personal of [false, true]) {
    for (const text of ["/帮助", "/菜单", "/指令", "/插件帮助", "/你好", "你好", "#你好", "＃你好", "!你好", "！你好", "其他插件的消息", "落子 8 8", "/落子 8 8", "!其他插件", "/同意", "/撤回"]) {
      const before = passed.length;
      assert.deepEqual(await send(text, "one", personal), []);
      assert.equal(passed.length, before + 1);
      assert.equal(passed.at(-1), text);
    }
  }
});

test("斜杠指令支持别名、参数和局内快捷操作，拒绝其他前缀", async (t) => {
  const { send } = await setup(t);
  const status = (await send("/xy设置AI对手"))[0];
  assert.ok(status.includes("/xy设置AI对手 aichat"));
  assert.ok(status.includes("/xy设置AI对手 关闭"));
  assert.deepEqual(await send("/开始24点"), ["[图片]"]);
  for (const prefix of ["/", "#", "＃", "!", "！", ""]) {
    assert.deepEqual(await send(prefix + "推箱子关卡列表"), prefix === "/" ? ["[图片]"] : []);
    for (const input of ["24点答题 99", "答题 99", "解 99", "= 99"]) {
      if (prefix !== "/") { assert.deepEqual(await send(prefix + input), []); continue; }
      assert.match((await send(prefix + input))[0], /未抽取/, prefix + input);
    }
  }
  assert.match((await send("/退出24点"))[0], /已结束/);
});

test("群聊和私聊交互事件均可开局、答题和退出", async (t) => {
  const { send } = await setup(t);
  for (const personal of [false, true]) {
    const click = (text) => send(text, "one", personal, "group", "interaction.create");
    assert.deepEqual(await click("/24点"), ["[图片]"]);
    assert.match((await click("/答 99"))[0], /未抽取/);
    assert.match((await click("/退出24点"))[0], /已结束/);
  }
});

test("24点快捷输入、群聊与私聊、不同群和不同玩家独立", async (t) => {
  const { send } = await setup(t);
  assert.deepEqual(await send("/二十四点"), ["[图片]"]);
  for (const args of [["two"], ["one", true], ["one", false, "other"]]) {
    assert.match((await send("/退出24点", ...args))[0], /没有进行中/);
  }
  assert.match((await send("/答 99"))[0], /未抽取/);
  assert.match((await send("/结束24点"))[0], /已结束/);
  assert.deepEqual(await send("/答 99"), []);
});

test("游戏别名、快捷规则和处理器模块均与迁移清单一致", async () => {
  const expected = JSON.parse(fs.readFileSync(new URL("game-routes.json", import.meta.url), "utf8"));
  const actual = gameRegistry.list().map((g) => [g.game, g.routes.map((r) => r.aliases), g.compactRoutes?.map((r) => String(r.pattern)) ?? null]);
  assert.deepEqual(actual, expected);
  for (const route of [...gameRegistry.getRoutes(), ...gameRegistry.getCompactRoutes()]) {
    assert.equal(typeof (await route.importer()).default, "function");
  }
});

test("公开协议、操作名、玩家与工具共享状态、卸载清理", async () => {
  const [config] = xianyuGameExpose.getConfigs();
  assert.equal(config.name, "xianyu-game-v1");
  const actions = config.actions;
  const games = ["minesweeper", "points24", "sokoban", "chineseChess", "animalChess"];
  assert.deepEqual(Object.keys(actions).sort(), [
    "status", "gobangSnapshot", "gobangMove",
    ...games.flatMap((game) => ["Start", "Snapshot", "Action", "Exit"].map((key) => game + key)),
  ].sort());
  const app = createTestApp({ config: {} });
  const session = { UserId: "player", ChannelId: "table" };
  const input = { guid: "table", session };
  try {
    await app.mount(plugin);
    assert.equal((await actions.status.handler(input)).games.length, 6);
    assert.equal(actions.points24Start.handler(input).started, true);
    assert.equal(gameSession.getActiveGame(session), "points24");
    assert.deepEqual(actions.points24Snapshot.handler(input).cards, gamePools.getGame(session, "points24").cards);
    assert.equal(actions.chineseChessStart.handler(input).ok, true);
    assert.ok(boardRooms.getRoomByGuid(input.guid, "chinese-chess"));
  } finally {
    await app.dispose();
  }
  assert.equal(gamePools.getGame(session, "points24"), undefined);
  assert.equal(gameSession.getActiveGame(session), undefined);
  assert.equal(boardRooms.getRoomByGuid(input.guid, "chinese-chess"), undefined);
  assert.equal(actions.points24Snapshot.handler({ guid: input.guid }), null);
});

test("所有游戏处理器显式传递事件，避免独立 AlemonJS 实例的上下文丢失", () => {
  const root = fileURLToPath(new URL("../src/", import.meta.url));
  const walk = (directory) => fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(file) : [file];
  });
  for (const file of walk(root).filter((file) => file.endsWith(".ts"))) {
    assert.doesNotMatch(fs.readFileSync(file, "utf8"), /\buseMessage\(\s*\)/, file);
  }
});

test("真实消息派发和 JSXP 出图覆盖菜单、单人操作及双人棋局", async (t) => {
  const app = createTestApp({ config: { processor: { repeated_user_time: 0 } } });
  t.after(() => app.dispose());
  await app.mount(plugin);
  let index = 0;
  const command = async (text, image = true, user = "red") => {
    const result = await app.dispatch({
      name: "message.create", Platform: "onebot", IsPrivate: false, ChannelId: "board",
      UserId: user, UserName: user, MessageId: String(++index), MessageText: "/" + text,
    });
    assert.deepEqual(result.errors, []);
    assert.equal(result.messages.length, 1, text);
    const [reply] = result.messages;
    assert.equal(reply.nodes.some((node) => node.type === "Image"), image, text + reply.text);
    return reply.text;
  };
  for (const help of ["咸鱼帮助", "咸鱼菜单", "xy帮助", "xianyu帮助", "扫雷帮助", "24点帮助", "推箱子帮助", "五子棋帮助", "中国象棋帮助", "斗兽棋帮助"]) {
    await command(help);
  }
  await command("扫雷难度 中等");
  await command("标记 A1");
  await command("取消标记 A1");
  await command("结束扫雷", false);
  await command("推箱子3");
  await command("w");
  assert.equal(await command("撤回"), "");
  await command("结束推箱子", false);
  for (const [name, move] of [["五子棋", "落子 8 8"], ["象棋", "移子 D1 E1"], ["斗兽棋", "移动 A0 B0"]]) {
    assert.match(await command("发起" + name, true), /发起/);
    await command("加入" + name, true, "blue");
    if (name === "斗兽棋") {
      assert.match(await command("斗兽棋移动 H0J1", false, "blue"), /行用字母 A 到 I/);
    }
    await command(move);
    if (name === "斗兽棋") {
      assert.match(await command("斗兽棋移动 H0H1", false, "blue"), /起点没有棋子/);
      await command("斗兽棋移动 H1H0", true, "blue");
    }
    assert.match(await command("结束" + name, true), /结束/);
  }
});

test("退出自己的单人游戏不应清掉同群另一位玩家的工具绑定", () => {
  const { actions } = xianyuGameExpose.getConfigs()[0];
  for (const game of ["points24", "sokoban"]) {
    const guid = "shared-" + game;
    const first = { guid, session: { ChannelId: guid, UserId: "A" } };
    const second = { guid, session: { ChannelId: guid, UserId: "B" } };
    const run = (method, input) => actions[game + method].handler(input);
    assert.equal(run("Start", first).started, true);
    assert.equal(run("Start", second).started, true);
    assert.equal(run("Exit", first).ended, true);
    assert.ok(run("Snapshot", { guid }), game);
    assert.equal(run("Exit", { guid }).ended, true);
    assert.equal(run("Snapshot", second), null);
  }
});

test("象棋仅在收到悔棋请求时接管同意和拒绝，退出后释放另一方", async (t) => {
  const { send, passed } = await setup(t);
  await send("/发起象棋", "red");
  await send("/加入象棋", "black");
  assert.deepEqual(await send("同意", "black"), []);
  assert.equal(passed.at(-1), "同意");
  await send("/移子 D1 E1", "red");
  assert.match((await send("/悔棋", "red"))[0], /请求悔棋/);
  assert.match((await send("/拒绝", "black"))[0], /拒绝/);
  await send("/结束象棋", "red");
  assert.equal(gameSession.getActiveGame({ ChannelId: "group", UserId: "black" }), undefined);
  assert.deepEqual(await send("拒绝", "black"), []);
  assert.equal(passed.at(-1), "拒绝");
});

test("AI 对手配置并发加载、保存、重启读取和失败恢复", async (t) => {
  const { createOpponentStore } = await import("../lib/infrastructure/storage/opponents.js");
  const { tmpdir } = await import("node:os");
  const directory = fs.mkdtempSync(path.join(tmpdir(), "xianyu-opponents-"));
  t.after(() => fs.rmSync(directory, { recursive: true }));
  const file = path.join(directory, "ai-opponents.json");
  fs.writeFileSync(file, JSON.stringify({ A: "old", B: "keep" }));
  const store = createOpponentStore(file);
  assert.deepEqual(await Promise.all(["A", "B"].map(store.getSelectedOpponent)), ["old", "keep"]);
  const groups = Array.from({ length: 12 }, (_, i) => ["group" + i, "bot" + i]);
  await Promise.all([
    ...groups.map(([id, bot]) => store.setSelectedOpponent(id, bot)),
    store.setSelectedOpponent("A", "new"),
    store.setSelectedOpponent("A"),
  ]);
  assert.deepEqual(JSON.parse(fs.readFileSync(file, "utf8")), { B: "keep", ...Object.fromEntries(groups) });
  const reopened = createOpponentStore(file);
  assert.equal(await reopened.getSelectedOpponent("group11"), "bot11");
  assert.equal(await reopened.getSelectedOpponent("A"), "");
  fs.unlinkSync(file);
  fs.mkdirSync(file);
  await assert.rejects(store.setSelectedOpponent("B", "bad"));
  assert.equal(await store.getSelectedOpponent("B"), "keep");
  fs.rmdirSync(file);
  await store.setSelectedOpponent("B", "recovered");
  assert.deepEqual(fs.readdirSync(directory), ["ai-opponents.json"]);
  assert.equal(await createOpponentStore(file).getSelectedOpponent("B"), "recovered");
});

test("同群扫雷玩家退出自己的对局时保留其他玩家的工具棋盘", async (t) => {
  const { bindMinesweeperSession } = await import("../lib/features/minesweeper/services/session.js");
  const { createMinesweeperGame } = await import("../lib/features/minesweeper/domain/game.js");
  const { actions } = xianyuGameExpose.getConfigs()[0];
  const guid = "minesweeper-table";
  const first = { UserId: "A", ChannelId: guid, guid };
  const second = { UserId: "a", ChannelId: guid, guid };
  const board = createMinesweeperGame("简单");
  gamePools.saveGame(second, "minesweeper", board);
  bindMinesweeperSession(guid, second);
  t.after(() => {
    actions.minesweeperExit.handler({ guid, session: second });
    gamePools.removeGame(first, "minesweeper");
  });
  assert.equal((await actions.minesweeperStart.handler({ guid, session: first })).ok, false);
  gamePools.saveGame(first, "minesweeper", createMinesweeperGame("中等"));
  assert.equal(actions.minesweeperExit.handler({ guid, session: first }).ended, true);
  assert.ok(actions.minesweeperSnapshot.handler({ guid }));
  assert.equal(gamePools.getGame(second, "minesweeper"), board);
});

test("五子棋旁观者查看棋盘不会丢失当前单人游戏", async (t) => {
  const { send } = await setup(t);
  await send("/发起五子棋", "player");
  await send("/24点", "observer");
  assert.deepEqual(await send("/五子棋", "observer"), ["[图片]"]);
  assert.match((await send("/答 99", "observer"))[0], /未抽取/);
  await send("/结束五子棋", "player");
  assert.match((await send("/答 99", "observer"))[0], /未抽取/);
});

test("重置与退出确认绑定玩家、会话和当前对局，过期按钮不能结束新局",async t=>{
  const {send}=await setup(t);
  const state=()=>gamePools.getGame({UserId:"one",ChannelId:"group"},"sokoban");
  const ticket=async command=>(await send(command))[0].match(/\/确认操作 [\da-f-]+/)[0];
  await send("/推箱子");
  await send("/w");
  const old=state();
  const reset=await ticket("/重新开始推箱子");
  for(const args of [["two"],["one",true],["one",false,"other"]]){
    assert.match((await send(reset,...args))[0],/过期/);
  }
  assert.equal(state(),old);
  assert.equal(old.moveCount,1);
  assert.deepEqual(await send(reset),["[图片]"]);
  assert.notEqual(state(),old);
  assert.equal(state().moveCount,0);
  assert.match((await send(reset))[0],/过期/);
  const stop=await ticket("/请求结束推箱子");
  await send("/结束推箱子");
  await send("/推箱子3");
  assert.match((await send(stop))[0],/过期/);
  assert.equal(state().levelIndex,2);
});

test("棋局查看不改变落子，认输出结算图，双方可按原模式重开",async t=>{
  const {send}=await setup(t);
  for(const name of ["五子棋","中国象棋","斗兽棋"]){
    assert.match((await send("/发起"+name,"red"))[0],/发起/);
    const cancel=(await send("/请求结束"+name,"red"))[0].match(/\/确认操作 [\da-f-]+/)[0];
    await send("/加入"+name,"blue");
    assert.match((await send(cancel,"red"))[0],/过期/);
    assert.match((await send("/请求结束"+name,"observer"))[0],/本人/);
    assert.deepEqual(await send("/查看棋盘","blue"),["[图片]"]);
    assert.match((await send("/结束"+name,"red"))[0],/获胜/);
    assert.match((await send("/再来一局","blue"))[0],/发起/);
    assert.match((await send("/再来一局","red"))[0],/已有对局/);
    await send("/结束"+name,"blue");
  }
});

test("同意悔棋只回棋盘，未获授权的第三人不能批准",async t=>{
  const {send}=await setup(t);
  await send("/发起象棋","red");
  await send("/加入象棋","black");
  assert.deepEqual(await send("/移子 D1 E1","red"),["[图片]"]);
  assert.match((await send("/悔棋","red"))[0],/请求悔棋/);
  assert.match((await send("/中国象棋同意","other"))[0],/没加入/);
  assert.deepEqual(await send("/同意","black"),["[图片]"]);
  assert.deepEqual(await send("/移子 D1 E1","red"),["[图片]"]);
});
