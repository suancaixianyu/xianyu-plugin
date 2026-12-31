import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { createTestApp } from "alemonjs/testing";

const descriptor = { id: "delayed", name: "测试对手", ready: true, games: ["gobang"] };
let takeTurn;
let beforeStatus;
mock.module(new URL("../lib/infrastructure/storage/opponents.js", import.meta.url).href, {
  namedExports: { getSelectedOpponent: async () => descriptor.id },
});
mock.module(new URL("../lib/services/game-agent.js", import.meta.url).href, {
  namedExports: {
    getGameHubStatus: async () => {
      await beforeStatus?.();
      return { selectedOpponent: descriptor.id, agents: [descriptor] };
    },
    getSelectedOpponent: async () => descriptor.id,
    findAgent: async () => ({ descriptor, invoke: (action, input) => takeTurn(action, input) }),
  },
});
const { default: plugin } = await import("../lib/index.js");
const { snapshotGobang, moveGobangFromAgent } = await import("../lib/features/gobang/expose.js");
const { boardRooms } = await import("../lib/services/game-room.js");
const { createGobangRoom, GOBANG_AGENT_USER_ID, placeGobangMove } = await import("../lib/features/gobang/domain/game.js");
const { requestGobangAgentTurn } = await import("../lib/features/gobang/services/agent.js");

function startTurn(guid) {
  const room = createGobangRoom("agent");
  room.players[GOBANG_AGENT_USER_ID] = { userId: GOBANG_AGENT_USER_ID, team: "白", nickname: "测试" };
  placeGobangMove(room, "黑", { row: 3, col: 3 });
  boardRooms.saveRoomByGuid(guid, "gobang", room);
  return room;
}

test("当前回合重复调用只落一子，回合结束后令牌失效", async () => {
  const guid = "retry";
  const room = startTurn(guid);
  let command;
  takeTurn = async (action, { token }) => {
    assert.equal(action, "takeTurn");
    command = { guid, token, row: 4, col: 5 };
    assert.equal((await moveGobangFromAgent({ ...command, token: "stale" })).ok, false);
    assert.equal((await moveGobangFromAgent(command)).ok, true);
    assert.equal((await moveGobangFromAgent(command)).duplicate, true);
  };
  const result = await requestGobangAgentTurn(guid, room);
  assert.equal(result.ok, true, result.reason);
  assert.equal(snapshotGobang(guid).moveCount, 2);
  assert.equal((await moveGobangFromAgent(command)).ok, false);
  boardRooms.clear();
});

test("旧令牌不能给同一会话的新局落子", async () => {
  const guid = "replacement";
  const old = startTurn(guid);
  takeTurn = async (_, { token }) => {
    const replacement = startTurn(guid);
    assert.equal((await moveGobangFromAgent({ guid, token, row: 4, col: 5 })).ok, false);
    assert.equal(replacement.state.moveCount, 1);
  };
  const result = await requestGobangAgentTurn(guid, old);
  assert.equal(result.ok, true, result.reason);
  boardRooms.clear();
});

test("等待 AI 时结束对局，旧请求返回后不会保存旧房间", { timeout: 15000 }, async () => {
  const app = createTestApp({ config: { processor: { repeated_user_time: 0 } } });
  const entered = Promise.withResolvers();
  const release = Promise.withResolvers();
  takeTurn = async (_, input) => {
    entered.resolve(input.guid);
    return release.promise;
  };
  let i = 0;
  const send = (MessageText) => app.dispatch({
    name: "message.create", Platform: "onebot", ChannelId: "test", UserId: "one",
    MessageText, MessageId: String(++i), IsPrivate: false, guid: "exit",
  });
  try {
    await app.mount(plugin);
    const opened = (await send("/五子棋")).messages[0];
    assert.ok(opened.nodes.some(n=>n.type==="Image"));
    assert.equal(opened.text, "");
    const move = send("/落子 8 8");
    const guid = await Promise.race([entered.promise, move.then(() => assert.fail("未进入外部 AI 回合"))]);
    assert.match((await send("/结束五子棋")).messages[0].text, /已结束/);
    assert.equal(snapshotGobang(guid), null);
    release.resolve();
    const result = await move;
    assert.deepEqual(result.errors, []);
    assert.equal(result.messages.length, 0);
    assert.equal(snapshotGobang(guid), null);
  } finally {
    release.resolve();
    await app.dispose();
  }
});

test("查询 AI 期间已发起的双人房间不会被迟到的人机开局覆盖", { timeout: 15000 }, async () => {
  const app = createTestApp({ config: { processor: { repeated_user_time: 0 } } });
  const entered = Promise.withResolvers();
  const release = Promise.withResolvers();
  beforeStatus = () => { entered.resolve(); return release.promise; };
  const send = (MessageText, UserId) => app.dispatch({
    name: "message.create", Platform: "onebot", ChannelId: "race", UserId,
    MessageText, MessageId: UserId, IsPrivate: false, guid: "race",
  });
  try {
    await app.mount(plugin);
    const waiting = send("/五子棋", "A");
    await entered.promise;
    assert.match((await send("/发起五子棋", "B")).messages[0].text, /发起/);
    release.resolve();
    await waiting;
    assert.match((await send("/加入五子棋", "C")).messages[0].text, /加入五子棋，执白棋/);
  } finally {
    beforeStatus = undefined;
    release.resolve();
    await app.dispose();
  }
});
