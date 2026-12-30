import { sendCard, sendText } from "../../../infrastructure/platform/card.js";
import { menuRows } from "../../../shared/buttons.js";
import { boardRooms } from "../../../services/game-room.js";
import { gameSession } from "../../../services/game-session.js";
import { ANIMAL_CHESS_GAME, opponentAnimalChessTeam } from "../domain/game.js";
import { getEventUserId } from "../../../infrastructure/platform/player.js";
import { renderAnimalChessMessage } from "./shared.js";
import { Text, useMessage } from "alemonjs";

// src/features/animal-chess/handlers/exit.ts
var exit_default = async (event) => {
	const [message] = useMessage(event);
	const userId = getEventUserId(event);
	const room = boardRooms.getRoom(event, ANIMAL_CHESS_GAME);
	if (!room) {
		await message.send(format(Text("没有正在进行的斗兽棋。")));
		return;
	}
	if (!room.players[userId]) {
		await message.send(format(Text("你还没加入斗兽棋，不能结束本局。")));
		return;
	}
	const loser = room.players[userId].team;
	const winner = opponentAnimalChessTeam(loser);
	boardRooms.removeRoom(event, ANIMAL_CHESS_GAME);
	gameSession.deactivate(event, ANIMAL_CHESS_GAME);
	if (room.status !== "playing") {
		await sendText(event, "斗兽棋已结束，房间已关闭。", menuRows("animal-chess"));
		return;
	}
	room.status = "finished";
	room.winner = winner;
	await sendCard(event, await renderAnimalChessMessage(room, `斗兽棋已结束，${winner}队获胜。`));
};

export { exit_default as default };