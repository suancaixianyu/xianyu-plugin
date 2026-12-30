import { sendCard } from "../../../infrastructure/platform/card.js";
import { boardRooms } from "../../../services/game-room.js";
import { gameSession } from "../../../services/game-session.js";
import { CHINESE_CHESS_GAME } from "../domain/game.js";
import { createChineseChessRoom } from "../domain/state.js";
import { getEventNickname, getEventUserId } from "../../../infrastructure/platform/player.js";
import { parseRequestedTeam, renderChineseChessMessage } from "./shared.js";
import { Text, useMessage } from "alemonjs";

// src/features/chinese-chess/handlers/join.ts
const getNextTeam = (room, requested) => {
	const playerCount = Object.keys(room.players).length;
	if (playerCount === 0) return "红";
	if (playerCount === 1) return "黑";
	return requested;
};
var join_default = async (event) => {
	const [message] = useMessage(event);
	const userId = getEventUserId(event);
	const nickname = getEventNickname(event);
	const requestedTeam = parseRequestedTeam(event);
	const existing = boardRooms.getRoom(event, CHINESE_CHESS_GAME);
	const room = existing && existing.status !== "finished" ? existing : createChineseChessRoom();
	if (room.players[userId]) {
		gameSession.activate(event, CHINESE_CHESS_GAME);
		await message.send(format(Text(`你已加入中国象棋，当前是${room.players[userId].team}方。`)));
		return;
	}
	const team = getNextTeam(room, requestedTeam);
	if (!team) {
		await message.send(format(Text("当前已有对局，请发送“/加入中国象棋红”或“/加入中国象棋黑”加入对应阵营。")));
		return;
	}
	room.players[userId] = {
		userId,
		nickname,
		team
	};
	if (Object.keys(room.players).length >= 2) room.status = "playing";
	boardRooms.saveRoom(event, CHINESE_CHESS_GAME, room);
	gameSession.activate(event, CHINESE_CHESS_GAME);
	if (room.status === "waiting") {
		await sendCard(event, await renderChineseChessMessage(room, `${nickname} 发起了中国象棋，执红先手。其他玩家发送“/加入中国象棋”开始。`));
		return;
	}
	await sendCard(event, await renderChineseChessMessage(room, `${nickname} 加入中国象棋，执${team}方。`));
};

export { join_default as default };