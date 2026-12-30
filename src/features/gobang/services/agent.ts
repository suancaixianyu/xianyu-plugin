import { randomUUID } from "node:crypto";
import { boardRooms } from "@src/services/game-room";
import {
  checkGobangWin,
  analyzeGobangTactics,
  GOBANG_AGENT_USER_ID,
  GOBANG_GAME,
  isGobangBoardFull,
  placeGobangMove,
  type GobangPoint,
  type GobangRoom,
} from "@src/features/gobang/domain/game";

import { findAgent, getSelectedOpponent } from "@src/services/game-agent";
type PendingGobangTurn = {
  room: GobangRoom;
  token: string;
  expiresAt: number;
  /** 同一个模型回合可能重复发出工具调用；成功后缓存结果以保证幂等。 */
  completed?: ReturnType<typeof snapshotGobang>;
};

const pendingTurns = new Map<string, PendingGobangTurn>();
export const snapshotGobang = (guid: string) => {
  const room = boardRooms.getRoomByGuid<GobangRoom["state"], GobangRoom["players"][string]["meta"]>(
    guid,
    GOBANG_GAME
  ) as GobangRoom | undefined;
  if (!room) return null;
  return {
    game: GOBANG_GAME,
    guid,
    status: room.status,
    mode: room.state.mode,
    current: room.state.current,
    // 二维数组按 board[y - 1][x - 1] 访问；用 x/y 而不是 row/col
    // 避免模型将“行”理解成水平方向后把坐标转置。
    coordinateSystem: {
      base: 1,
      origin: "左上角",
      inputOrder: "x y（横坐标、纵坐标）",
      boardIndex: "board[y - 1][x - 1]",
      moveArguments: "gobang_move 传 x（横坐标）和 y（纵坐标）",
    },
    tactics: analyzeGobangTactics(room.state.board),
    board: room.state.board.map((row) => [...row]),
    lastMove: room.state.lastMove
      ? { x: room.state.lastMove.col + 1, y: room.state.lastMove.row + 1 }
      : undefined,
    moveCount: room.state.moveCount,
    players: Object.values(room.players).map((player) => ({
      userId: player.userId,
      nickname: player.nickname,
      team: player.team,
    })),
  };
};

const getPendingTurn = (guid: string, token: string) => {
  const pending = pendingTurns.get(guid);
  // 迟到的旧令牌不能撤销当前对局的有效回合。
  if (!pending || pending.token !== token) return null;
  if (pending.expiresAt < Date.now()) {
    pendingTurns.delete(guid);
    return null;
  }
  return pending;
};

export const moveGobangFromAgent = async (input: {
  guid?: string;
  row?: number;
  col?: number;
  token?: string;
}) => {
  const guid = String(input.guid ?? "").trim();
  const row = Number(input.row);
  const col = Number(input.col);
  if (!guid || !Number.isInteger(row) || !Number.isInteger(col)) {
    return { ok: false, error: "guid、row、col 必须有效" };
  }
  const pending = getPendingTurn(guid, String(input.token ?? ""));
  if (!pending) {
    return { ok: false, error: "AI 落子令牌无效或已过期" };
  }
  if (boardRooms.getRoomByGuid(guid, GOBANG_GAME) !== pending.room) {
    return { ok: false, error: "五子棋对局已变更" };
  }
  if (pending.completed) {
    return { ok: true, duplicate: true, snapshot: pending.completed };
  }
  const room = boardRooms.getRoomByGuid<GobangRoom["state"], GobangRoom["players"][string]["meta"]>(
    guid,
    GOBANG_GAME
  ) as GobangRoom | undefined;
  if (!room || room.status !== "playing" || room.state.mode !== "agent") {
    return { ok: false, error: "当前没有由 AI 对手接管的五子棋" };
  }
  if (room.state.current !== "白" || !room.players[GOBANG_AGENT_USER_ID]) {
    return { ok: false, error: "当前不是 AI 的回合" };
  }
  const point: GobangPoint = { row: row - 1, col: col - 1 };
  if (
    point.row < 0 ||
    point.col < 0 ||
    point.row >= room.state.board.length ||
    point.col >= room.state.board.length ||
    room.state.board[point.row][point.col] !== "-"
  ) {
    return { ok: false, error: "落子坐标越界或已有棋子" };
  }
  placeGobangMove(room, "白", point);
  if (checkGobangWin(room.state.board, point)) {
    room.status = "finished";
    room.winner = "白";
  } else if (isGobangBoardFull(room.state.board)) {
    room.status = "finished";
  }
  boardRooms.saveRoomByGuid(guid, GOBANG_GAME, room);
  const snapshot = snapshotGobang(guid);
  pending.completed = snapshot;
  return { ok: true, snapshot };
};

export const requestGobangAgentTurn = async (guid: string | undefined, room: GobangRoom) => {
  const safeGuid = String(guid ?? "").trim();
  const opponentId = await getSelectedOpponent(safeGuid);
  if (!safeGuid || !opponentId) {
    return { ok: false, reason: "当前会话未选择 AI 对手" };
  }
  const agent = await findAgent(opponentId, safeGuid);
  if (!agent || agent.descriptor.ready !== true || !agent.descriptor.games?.includes(GOBANG_GAME)) {
    return { ok: false, reason: "所选 AI 对手未订阅、不可用或不支持五子棋" };
  }
  const snapshot = snapshotGobang(safeGuid);
  if (boardRooms.getRoomByGuid(safeGuid, GOBANG_GAME) !== room || !snapshot || snapshot.status !== "playing" || snapshot.current !== "白") {
    return { ok: false, reason: "当前不是 AI 的五子棋回合" };
  }
  const token = randomUUID();
  pendingTurns.set(safeGuid, { room, token, expiresAt: Date.now() + 120000 });
  try {
    const result = await agent.invoke("takeTurn", {
      game: GOBANG_GAME,
      guid: safeGuid,
      token,
      snapshot,
    });
    return { ok: true, result };
  } catch (error: any) {
    return { ok: false, reason: error?.message || "AI 对手处理失败" };
  } finally {
    const pending = pendingTurns.get(safeGuid);
    if (pending?.token === token) pendingTurns.delete(safeGuid);
  }
};


export const clearPendingTurns = () => pendingTurns.clear();
