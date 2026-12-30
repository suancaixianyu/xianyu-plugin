import { boardRooms } from "@src/services/game-room";
import { gameSession } from "@src/services/game-session";
import { CHINESE_CHESS_GAME } from "@src/features/chinese-chess/domain/game";
import {
  createChineseChessRoom, CHINESE_CHESS_COLS, CHINESE_CHESS_ROWS,
  pointKey, type ChineseChessRoom, type ChineseChessTeam,
} from "@src/features/chinese-chess/domain/state";
import {
  parseChineseChessCoordinateMove, parseChineseChessNotationMove,
} from "@src/features/chinese-chess/domain/parser";
import { applyChineseChessMove, validateChineseChessMove } from "@src/features/chinese-chess/domain/rules";
import { identity, type ToolInput } from "@src/services/tool-session";
import { roomPlayers } from "@src/services/game-room";
const snapshotChineseChess = (guid: string, room: ChineseChessRoom) => ({
  game: CHINESE_CHESS_GAME, guid, status: room.status, current: room.state.current, winner: room.winner,
  coordinateSystem: { origin: "左上角", input: "A1 至 J9", boardIndex: "board[row][col]" },
  board: Array.from({ length: CHINESE_CHESS_ROWS }, (_, row) =>
    Array.from({ length: CHINESE_CHESS_COLS }, (_, col) => {
      const key = pointKey({ row, col });
      return { piece: room.state.board[key], owner: room.state.ownership[key] };
    })),
  lastMove: room.state.lastMove ? structuredClone(room.state.lastMove) : undefined,
  players: roomPlayers(room),
});

export const chineseChessSnapshot = (input: ToolInput) => {
  const guid = String(input.guid ?? "").trim();
  const room = guid ? boardRooms.getRoomByGuid(guid, CHINESE_CHESS_GAME) as ChineseChessRoom | undefined : undefined;
  return room ? snapshotChineseChess(guid, room) : null;
};

export const chineseChessStart = (input: ToolInput & { nickname?: string }) => {
  const scope = identity(input);
  if ("error" in scope) return { ok: false, error: scope.error };
  const room = boardRooms.getRoomByGuid(scope.guid, CHINESE_CHESS_GAME) as ChineseChessRoom | undefined ?? createChineseChessRoom();
  if (!room.players[scope.event.UserId!]) {
    const count = Object.keys(room.players).length;
    if (count >= 2 || room.status === "finished") return { ok: false, error: "当前对局无法加入" };
    const team: ChineseChessTeam = count === 0 ? "红" : "黑";
    room.players[scope.event.UserId!] = { userId: scope.event.UserId!, nickname: input.nickname || scope.event.UserId!, team };
    if (count === 1) room.status = "playing";
  }
  boardRooms.saveRoomByGuid(scope.guid, CHINESE_CHESS_GAME, room);
  gameSession.activate(scope.event, CHINESE_CHESS_GAME);
  return { ok: true, snapshot: snapshotChineseChess(scope.guid, room) };
};

export const chineseChessAction = (input: ToolInput & { move?: string }) => {
  const scope = identity(input);
  if ("error" in scope) return { ok: false, error: scope.error };
  const room = boardRooms.getRoomByGuid(scope.guid, CHINESE_CHESS_GAME) as ChineseChessRoom | undefined;
  if (!room || room.status !== "playing") return { ok: false, error: "当前没有进行中的中国象棋对局" };
  const raw = String(input.move ?? "").trim();
  const intent = parseChineseChessCoordinateMove(raw) ?? parseChineseChessCoordinateMove(`移子 ${raw}`)
    ?? parseChineseChessNotationMove(raw, room, scope.event.UserId!);
  if (!intent) return { ok: false, error: "走法格式不正确" };
  const result = validateChineseChessMove(room, intent, scope.event.UserId!);
  if (!result.ok) return { ok: false, error: result.message, snapshot: snapshotChineseChess(scope.guid, room) };
  applyChineseChessMove(room, intent);
  if (result.win) { room.status = "finished"; room.winner = room.players[scope.event.UserId!].team; gameSession.deactivate(scope.event, CHINESE_CHESS_GAME); }
  boardRooms.saveRoomByGuid(scope.guid, CHINESE_CHESS_GAME, room);
  return { ok: true, check: result.check, snapshot: snapshotChineseChess(scope.guid, room) };
};

export const chineseChessExit = (input: ToolInput) => {
  const scope = identity(input);
  if ("error" in scope) return { ok: false, error: scope.error };
  const room = boardRooms.getRoomByGuid(scope.guid, CHINESE_CHESS_GAME) as ChineseChessRoom | undefined;
  if (!room) return { ok: true, ended: false };
  if (!room.players[scope.event.UserId!]) return { ok: false, error: "只有对局参与者可以结束对局" };
  boardRooms.removeRoom(scope.event, CHINESE_CHESS_GAME);
  gameSession.deactivate(scope.event, CHINESE_CHESS_GAME);
  return { ok: true, ended: true, winner: Object.values(room.players).find((player) => player.userId !== scope.event.UserId)?.team };
};
