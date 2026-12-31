import test from "node:test";
import assert from "node:assert/strict";
import { createTestApp } from "alemonjs/testing";
import { createResult, ResultCode } from "alemonjs";
import { GROUP_AT_MESSAGE_CREATE, C2C_MESSAGE_CREATE } from "../node_modules/@alemonjs/qq-bot/lib/sends.js";
import plugin from "../lib/index.js";
import { playRows, menuRows, hallRows } from "../lib/shared/buttons.js";
import { sendCard, layout } from "../lib/infrastructure/platform/card.js";
import { gameIds } from "../lib/shared/games.js";
import { gamePools } from "../lib/services/game-pools.js";
import { getSokobanLevels } from "../lib/features/sokoban/domain/game.js";
import { visibleGrid } from "../lib/features/sokoban/presentation/map.js";

function clientFor(t) {
  const app = createTestApp({ config: { processor: { repeated_user_time: 0 } } });
  t.after(() => app.dispose());
  app.actions.on("media.resource.capabilities", () => [
    createResult(ResultCode.Ok, "fixture", {
      usages: { message: { available: true, upload: true, scope: "conversation" } },
    }),
  ]);
  return app;
}

test("所有游戏按状态生成指令，布局保留参数和组合限制", () => {
  for (const rows of [
    hallRows,
    ...gameIds.flatMap((id) => [menuRows(id), playRows(id, "playing"), playRows(id, "finished")]),
  ]) {
    const layoutRows = layout(rows);
    assert.ok(layoutRows.length <= 5);
    assert.ok(layoutRows.every((row) => row.length <= 5));
    assert.deepEqual(layoutRows.flat(), rows.flat());
  }
  assert.equal(
    layout([
      [
        ["测试", "/推箱子移动 w"],
        ["重复", "/推箱子移动 w"],
      ],
    ])[0].length,
    1,
  );
  for (const grid of getSokobanLevels()) {
    const visible = visibleGrid(grid);
    assert.deepEqual(visible.flat().filter(Boolean), grid.flat().filter(Boolean));
  }
});

for (const kind of ["groupMessage", "privateMessage"]) {
  test(kind + " 实际 QQ 请求只含一条图片键盘，按键可连续操作", async (t) => {
    const app = clientFor(t);
    await app.mount(plugin);
    const requests = [];
    const upload = async (_id, file) => {
      assert.ok(file.file_data.length > 5000);
      return { file_info: "image" };
    };
    const post = async (_id, body) => {
      requests.push(body);
      return { id: "ok" };
    };
    const client = {
      postRichMediaByGroup: upload,
      postRichMediaByUser: upload,
      groupOpenMessages: post,
      usersOpenMessages: post,
    };
    app.actions.on("message.send", ({ payload: { event, params } }) => {
      assert.equal(params.replyId, event.MessageId);
      const route = kind === "groupMessage" ? GROUP_AT_MESSAGE_CREATE : C2C_MESSAGE_CREATE;
      return route(client, event, params.format, { replyId: params.replyId });
    });
    let i = 0;
    const run = async (text, image = true) => {
      const event = app.events[kind](
        { platform: "qq-bot", userId: "player", groupId: "group", botId: "local" },
        { MessageText: text, MessageId: String(++i) },
      );
      const result = await app.dispatch(event);
      assert.deepEqual(result.errors, []);
      assert.equal(requests.length, 1, text);
      const body = requests.pop();
      if (image) {
        assert.equal(body.msg_type, 7);
        assert.equal(body.media.file_info, "image");
      } else {
        assert.ok(!body.media);
        assert.ok(body.content || body.markdown?.content, text);
      }
      assert.ok(body.keyboard?.content.rows.length, text);
      const actions = body.keyboard.content.rows.flatMap((row) => row.buttons.map((b) => b.action));
      return { body, actions, event };
    };
    const hello = await run("/你好",false);
    assert.equal(hello.actions[0].data,"/咸鱼帮助");
    const status = await run("/xy设置AI对手",false);
    assert.ok(status.actions.some(a=>a.data==="/xy设置AI对手 关闭"));
    const home = await run("/咸鱼帮助");
    assert.equal(home.actions.length, 6);
    const help = await run(home.actions.find((a) => a.data === "/推箱子帮助").data);
    const play = await run(help.actions.find((a) => a.data === "/推箱子").data);
    assert.equal(play.actions.find((a) => a.data === "/请求结束推箱子").enter, true);
    const up = play.actions.find((a) => a.data === "/推箱子移动 w");
    assert.equal(up.enter, true);
    const moved = await run(up.data);
    assert.equal(gamePools.getGame(moved.event, "sokoban").moveCount, 1);
    const undone = await run(moved.actions.find((a) => a.data === "/推箱子撤回").data);
    assert.equal(gamePools.getGame(undone.event, "sokoban").moveCount, 0);
    const blocked = await run("/推箱子撤回",false);
    assert.ok(blocked.actions.some(a=>a.data==="/推箱子移动 w"));
    const list=await run("/推箱子关卡列表 2");
    assert.ok(list.actions.some(a=>a.data==="/推箱子7"));
    assert.ok(list.actions.some(a=>a.data==="/推箱子关卡列表 3"));
    const change=await run("/推箱子7",false);
    const confirm=change.actions.find(a=>a.data.startsWith("/确认操作 ")).data;
    await run(confirm);
    assert.equal(gamePools.getGame(play.event,"sokoban").levelIndex,6);
    const reset=await run("/重新开始推箱子",false);
    await run(reset.actions.find(a=>a.data.startsWith("/取消操作 ")).data,false);
    const stop=await run("/请求结束推箱子",false);
    await run(stop.actions.find(a=>a.data.startsWith("/确认操作 ")).data,false);
    assert.equal(gamePools.getGame(play.event,"sokoban"),undefined);
    const replay=await run("/再来一局");
    assert.equal(gamePools.getGame(replay.event,"sokoban").levelIndex,6);
    const last=await run("/推箱子关卡列表 3");
    assert.ok(last.actions.some(a=>a.data==="/推箱子15"));
    assert.ok(!last.actions.some(a=>a.data==="/推箱子16"));
    const hand = await run("/开始24点");
    assert.equal(hand.actions.find(a=>a.data.trim()==="/24点解").enter,false);
    const wrong=await run("/解 99",false);
    assert.ok(wrong.actions.some(a=>a.data==="/查看牌面"));
    await run("/查看牌面");
    await run("/当前游戏");
    const game = gamePools.getGame(hand.event, "points24");
    game.cards = ["8", "2", "3", "A"];
    const done = await run("/解 (8-2)*(3+1)");
    assert.match(done.body.content, /计算正确/);
    assert.ok(done.actions.some((a) => a.data === "/再来一局 24点"));
    const tool=await run("/推箱子关卡工具",false);
    assert.ok(tool.actions.some(a=>a.type===0 && a.data.startsWith("https://")));
    const mines=await run("/扫雷难度 困难");
    assert.equal(mines.actions.filter(a=>a.enter===false).length,3);
    await run("/结束扫雷",false);
    await run("/再来一局 扫雷");
    assert.equal(gamePools.getGame(mines.event,"minesweeper").mine,99);
  });
}

test("明确拒绝时降级，未知回执不重复发送，缺图时提供文字和按钮", async (t) => {
  const app = clientFor(t);
  const event = app.events.groupMessage({
    platform: "qq-bot",
    userId: "user",
    groupId: "group",
    botId: "local",
  });
  let response;
  const sent = [];
  app.actions.on("message.send", ({ payload: { params } }) => {
    sent.push(params.format);
    return [sent.length === 1 ? response : createResult(ResultCode.Ok, "ok")];
  });
  const run = async (image) => {
    sent.length = 0;
    const result = await app.runHandler(
      (e) => sendCard(e, { image, caption: "测试", fallback: "备用", rows: [[["上", "/推箱子移动 w"]]] }),
      event,
    );
    assert.deepEqual(result.errors, []);
  };
  response = {
    code: ResultCode.Fail,
    media: { stage: "prepare", reason: "MESSAGE_COMBINATION_UNSUPPORTED" },
  };
  await run(Buffer.from("example"));
  assert.equal(sent.length, 2);
  assert.ok(sent[1].some((n) => n.type === "Image"));
  assert.ok(!sent[1].some((n) => n.type === "BT.group"));
  assert.match(JSON.stringify(sent[1]), /推箱子移动 w/);
  response = { code: ResultCode.Fail, message: "timeout" };
  await run(Buffer.from("example"));
  assert.equal(sent.length, 1);
  response = createResult(ResultCode.Ok, "ok");
  await run(false);
  assert.deepEqual(
    sent[0].map((n) => n.type),
    ["Text", "BT.group"],
  );
});

test("渲染异常时保留手动指令，困难扫雷不显示未翻开的雷", async () => {
  const { renderBoard } = await import("../lib/infrastructure/render/board.js");
  const { default: MapView } = await import("../lib/features/minesweeper/presentation/map.js");
  const { createMinesweeperGame } = await import("../lib/features/minesweeper/domain/game.js");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { createElement } = await import("react");
  const game = createMinesweeperGame("困难");
  const before = renderToStaticMarkup(createElement(MapView, { game }));
  for (const cell of Object.values(game.map)) {
    cell.isMine = !cell.isMine;
    cell.value = 8;
  }
  assert.equal(renderToStaticMarkup(createElement(MapView, { game })), before);
  const card = await renderBoard(
    () => {
      throw new Error("test render failure");
    },
    {},
    menuRows("points24"),
  );
  assert.equal(card.image, false);
  assert.match(card.fallback, /开始24点/);
});

test("关闭已结束的棋局不会把获胜玩家判为认输", async (t) => {
  const app = clientFor(t);
  await app.mount(plugin);
  const { boardRooms } = await import("../lib/services/game-room.js");
  const { createGobangRoom } = await import("../lib/features/gobang/domain/game.js");
  const room = createGobangRoom("versus");
  room.players.p = { userId: "p", nickname: "红", team: "黑" };
  room.status = "finished";
  room.winner = "黑";
  boardRooms.saveRoomByGuid("closed", "gobang", room);
  const result = await app.dispatch({
    name: "message.create",
    Platform: "onebot",
    UserId: "p",
    ChannelId: "g",
    MessageId: "1",
    MessageText: "/结束五子棋",
    guid: "closed",
  });
  assert.deepEqual(result.errors, []);
  assert.match(result.messages[0].text, /房间已关闭/);
  assert.equal(boardRooms.getRoomByGuid("closed", "gobang"), undefined);
});
