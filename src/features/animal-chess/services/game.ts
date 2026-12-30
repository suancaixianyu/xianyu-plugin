import { boardRooms } from "@src/services/game-room";
import { gameSession } from "@src/services/game-session";
import type { ScopedEvent } from "@src/shared/types";
import { ANIMAL_CHESS_GAME, applyAnimalChessMove, validateAnimalChessMove, type AnimalChessRoom, type AnimalChessTeam } from "../domain/game";

export function playMove(event: ScopedEvent, room: AnimalChessRoom, userId: string, intent: Parameters<typeof validateAnimalChessMove>[1]) {
  const result = validateAnimalChessMove(room, intent, userId);
  if (!result.ok) return result;

  const team = room.players[userId].team as AnimalChessTeam;
  applyAnimalChessMove(room, intent, team);
  if (result.win) {
    room.status = "finished";
    room.winner = team;
    gameSession.deactivate(event, ANIMAL_CHESS_GAME);
  }
  boardRooms.saveRoom(event, ANIMAL_CHESS_GAME, room);
  return result;
}
