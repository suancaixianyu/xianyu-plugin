import { boardRooms } from "@src/services/game-room";
import { gameSession } from "@src/services/game-session";
import type { ScopedEvent } from "@src/shared/types";
import { CHINESE_CHESS_GAME } from "../domain/game";
import type { ChineseChessRoom } from "../domain/state";
import { applyChineseChessMove, validateChineseChessMove } from "../domain/rules";

export function playMove(event: ScopedEvent, room: ChineseChessRoom, userId: string, intent: Parameters<typeof validateChineseChessMove>[1]) {
  const result = validateChineseChessMove(room, intent, userId);
  if (!result.ok) return result;

  const team = room.players[userId].team;
  applyChineseChessMove(room, intent);
  if (result.win) {
    room.status = "finished";
    room.winner = team;
    gameSession.deactivate(event, CHINESE_CHESS_GAME);
  }
  boardRooms.saveRoom(event, CHINESE_CHESS_GAME, room);
  return result;
}
