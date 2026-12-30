import { boardRooms } from "../../../services/game-room.js";
import { gameSession } from "../../../services/game-session.js";
import { CHINESE_CHESS_GAME } from "../domain/game.js";
import { applyChineseChessMove, validateChineseChessMove } from "../domain/rules.js";

// src/features/chinese-chess/services/game.ts
function playMove(event, room, userId, intent) {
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

export { playMove };