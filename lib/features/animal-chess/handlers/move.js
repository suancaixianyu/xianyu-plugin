import { menuRows } from "../../../shared/buttons.js";
import { sendCard, sendText } from "../../../infrastructure/platform/card.js";
import { playMove } from "../services/game.js";
import { boardRooms } from "../../../services/game-room.js";
import { gameSession } from "../../../services/game-session.js";
import { ANIMAL_CHESS_GAME, parseAnimalChessMove } from "../domain/game.js";
import { getEventUserId } from "../../../infrastructure/platform/player.js";
import { renderAnimalChessMessage } from "./shared.js";
import { Text, useMessage } from "alemonjs";

// src/features/animal-chess/handlers/move.ts
var move_default = async (event) => {
	const [message] = useMessage(event);
	const userId = getEventUserId(event);
	const room = boardRooms.getRoom(event, ANIMAL_CHESS_GAME);
	if (!room || room.status === "finished") {
		await sendText(event, "请先发送 /发起斗兽棋 或 /加入斗兽棋。", menuRows("animal-chess"));
		return;
	}
	if (room.status === "waiting") {
		await sendText(event, "斗兽棋正在等待第二位玩家加入。", menuRows("animal-chess"));
		return;
	}
	const intent = parseAnimalChessMove(String(event.MessageText ?? ""));
	if (!intent) {
		await message.send(format(Text("行用字母 A 到 I，列用数字 0 到 6。请发送 /斗兽棋移动 A0 B0（起点 终点）。")));
		return;
	}
	const result = playMove(event, room, userId, intent);
	if (!result.ok) {
		await message.send(format(Text(result.message ?? "移动不正确")));
		return;
	}
	if (result.win) {
		await sendCard(event, await renderAnimalChessMessage(room, `恭喜${room.winner}队获得胜利！`));
		return;
	}
	gameSession.activate(event, ANIMAL_CHESS_GAME);
	await sendCard(event, await renderAnimalChessMessage(room));
};

export { move_default as default };