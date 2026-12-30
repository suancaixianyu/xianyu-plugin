import { boardRooms } from "@src/services/game-room";
import { gameSession } from "@src/services/game-session";
import {
  ANIMAL_CHESS_GAME, applyAnimalChessMove, createAnimalChessRoom,
  parseAnimalChessMove, validateAnimalChessMove, type AnimalChessRoom,
  type AnimalChessTeam,
} from "@src/features/animal-chess/domain/game";
import { identity, type ToolInput } from "@src/services/tool-session";
import { roomPlayers } from "@src/services/game-room";
const snapshotAnimalChess = (guid: string, room: AnimalChessRoom) => ({
  game: ANIMAL_CHESS_GAME, guid, status: room.status, current: room.state.current, winner: room.winner,
  coordinateSystem: { origin: "左上角", input: "A0 至 I6", boardIndex: "board[row][col]" },
  board: room.state.board.map((row) => row.map((cell) => ({ ...cell }))),
  lastMove: room.state.lastMove ? structuredClone(room.state.lastMove) : undefined,
  moveCount: room.state.moveCount, players: roomPlayers(room),
});

export const animalChessSnapshot = (input: ToolInput) => {
  const guid = String(input.guid ?? "").trim();
  const room = guid ? boardRooms.getRoomByGuid(guid, ANIMAL_CHESS_GAME) as AnimalChessRoom | undefined : undefined;
  return room ? snapshotAnimalChess(guid, room) : null;
};

export const animalChessStart = (input: ToolInput & { nickname?: string }) => {
  const scope = identity(input);
  if ("error" in scope) return { ok: false, error: scope.error };
  const room = boardRooms.getRoomByGuid(scope.guid, ANIMAL_CHESS_GAME) as AnimalChessRoom | undefined ?? createAnimalChessRoom();
  if (!room.players[scope.event.UserId!]) {
    const count = Object.keys(room.players).length;
    if (count >= 2 || room.status === "finished") return { ok: false, error: "当前对局无法加入" };
    const team: AnimalChessTeam = count === 0 ? "红" : "蓝";
    room.players[scope.event.UserId!] = { userId: scope.event.UserId!, nickname: input.nickname || scope.event.UserId!, team };
    if (count === 1) room.status = "playing";
  }
  boardRooms.saveRoomByGuid(scope.guid, ANIMAL_CHESS_GAME, room);
  gameSession.activate(scope.event, ANIMAL_CHESS_GAME);
  return { ok: true, snapshot: snapshotAnimalChess(scope.guid, room) };
};

export const animalChessAction = (input: ToolInput & { move?: string }) => {
  const scope = identity(input);
  if ("error" in scope) return { ok: false, error: scope.error };
  const room = boardRooms.getRoomByGuid(scope.guid, ANIMAL_CHESS_GAME) as AnimalChessRoom | undefined;
  if (!room || room.status !== "playing") return { ok: false, error: "当前没有进行中的斗兽棋对局" };
  const raw = String(input.move ?? "").trim();
  const intent = parseAnimalChessMove(raw) ?? parseAnimalChessMove(`移动 ${raw}`);
  if (!intent) return { ok: false, error: "走法格式不正确" };
  const result = validateAnimalChessMove(room, intent, scope.event.UserId!);
  if (!result.ok) return { ok: false, error: result.message, snapshot: snapshotAnimalChess(scope.guid, room) };
  const team = room.players[scope.event.UserId!].team as AnimalChessTeam;
  applyAnimalChessMove(room, intent, team);
  if (result.win) { room.status = "finished"; room.winner = team; gameSession.deactivate(scope.event, ANIMAL_CHESS_GAME); }
  boardRooms.saveRoomByGuid(scope.guid, ANIMAL_CHESS_GAME, room);
  return { ok: true, snapshot: snapshotAnimalChess(scope.guid, room) };
};

export const animalChessExit = (input: ToolInput) => {
  const scope = identity(input);
  if ("error" in scope) return { ok: false, error: scope.error };
  const room = boardRooms.getRoomByGuid(scope.guid, ANIMAL_CHESS_GAME) as AnimalChessRoom | undefined;
  if (!room) return { ok: true, ended: false };
  if (!room.players[scope.event.UserId!]) return { ok: false, error: "只有对局参与者可以结束对局" };
  boardRooms.removeRoom(scope.event, ANIMAL_CHESS_GAME);
  gameSession.deactivate(scope.event, ANIMAL_CHESS_GAME);
  return { ok: true, ended: true, winner: Object.values(room.players).find((player) => player.userId !== scope.event.UserId)?.team };
};
