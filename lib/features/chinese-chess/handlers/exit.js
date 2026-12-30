import { boardRooms } from "../../../services/game-room.js";
import { gameSession } from "../../../services/game-session.js";
import { CHINESE_CHESS_GAME } from "../domain/game.js";
import { getEventUserId } from "../../../infrastructure/platform/player.js";
import "./shared.js";
import { Text, useMessage } from "alemonjs";

// src/features/chinese-chess/handlers/exit.ts
var exit_default = async (event) => {
	const [message] = useMessage(event);
	const userId = getEventUserId(event);
	const room = boardRooms.getRoom(event, CHINESE_CHESS_GAME);
	if (!room) {
		await message.send(format(Text("没有正在进行的中国象棋。")));
		return;
	}
	if (!room.players[userId]) {
		await message.send(format(Text("你还没加入中国象棋，不能结束本局。")));
		return;
	}
	const winner = room.players[userId].team === "红" ? "黑" : "红";
	boardRooms.removeRoom(event, CHINESE_CHESS_GAME);
	gameSession.deactivate(event, CHINESE_CHESS_GAME);
	if (room.status !== "playing") {
		await message.send(format(Text("中国象棋已结束，房间已关闭。")));
		return;
	}
	await message.send(format(Text(`中国象棋已结束，${winner}方获胜。`)));
};

export { exit_default as default };