import { sendCard, sendText } from "../../../infrastructure/platform/card.js";
import { boardRooms } from "../../../services/game-room.js";
import { gameSession } from "../../../services/game-session.js";
import { GOBANG_GAME, createGobangRoom } from "../domain/state.js";
import { getEventNickname, getEventUserId } from "../../../infrastructure/platform/player.js";
import { renderGobangMessage } from "./shared.js";
import { Text, useMessage } from "alemonjs";

// src/features/gobang/handlers/join.ts
const isJoinCommand = (event) => /加入/.test(String(event.MessageText ?? ""));
const getNextTeam = (room) => {
	const used = new Set(Object.values(room.players).map((player) => player.team));
	if (!used.has("黑")) return "黑";
	if (!used.has("白")) return "白";
	return null;
};
var join_default = async (event) => {
	const [message] = useMessage(event);
	const userId = getEventUserId(event);
	const nickname = getEventNickname(event);
	let room = boardRooms.getRoom(event, GOBANG_GAME);
	if (!room || room.status === "finished") room = createGobangRoom("versus");
	if (room.state.mode !== "versus") {
		await message.send(format(Text("当前是人机五子棋，请先结束后再发起双人对战。")));
		return;
	}
	if (room.players[userId]) {
		gameSession.activate(event, GOBANG_GAME);
		await sendText(event, `你已加入五子棋，当前是${room.players[userId].team}棋。`, [[["查看棋盘", "/查看棋盘 五子棋"]]]);
		return;
	}
	const team = getNextTeam(room);
	if (!team) {
		await message.send(format(Text("当前五子棋已有两位玩家。")));
		return;
	}
	room.players[userId] = {
		userId,
		nickname,
		team,
		meta: { symbol: team === "黑" ? "X" : "O" }
	};
	if (Object.keys(room.players).length >= 2) room.status = "playing";
	boardRooms.saveRoom(event, GOBANG_GAME, room);
	gameSession.activate(event, GOBANG_GAME);
	if (room.status === "waiting") {
		const verb = isJoinCommand(event) ? "加入" : "发起";
		await sendCard(event, await renderGobangMessage(room, `${nickname} ${verb}了五子棋，执黑先手。其他玩家发送“/加入五子棋”。`));
		return;
	}
	await sendCard(event, await renderGobangMessage(room, `${nickname} 加入五子棋，执${team}棋。`));
};

export { join_default as default };