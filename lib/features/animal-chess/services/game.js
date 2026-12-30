import { boardRooms } from "../../../services/game-room.js";
import { gameSession } from "../../../services/game-session.js";
import { ANIMAL_CHESS_GAME, applyAnimalChessMove, validateAnimalChessMove } from "../domain/game.js";

// src/features/animal-chess/services/game.ts
function playMove(event, room, userId, intent) {
	const result = validateAnimalChessMove(room, intent, userId);
	if (!result.ok) return result;
	const team = room.players[userId].team;
	applyAnimalChessMove(room, intent, team);
	if (result.win) {
		room.status = "finished";
		room.winner = team;
		gameSession.deactivate(event, ANIMAL_CHESS_GAME);
	}
	boardRooms.saveRoom(event, ANIMAL_CHESS_GAME, room);
	return result;
}

export { playMove };