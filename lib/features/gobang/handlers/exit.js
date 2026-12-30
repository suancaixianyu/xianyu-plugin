import { sendCard, sendText } from "../../../infrastructure/platform/card.js";
import { menuRows } from "../../../shared/buttons.js";
import { boardRooms } from "../../../services/game-room.js";
import { gameSession } from "../../../services/game-session.js";
import { GOBANG_AGENT_USER_ID, GOBANG_AI_USER_ID, GOBANG_GAME } from "../domain/state.js";
import { getEventUserId } from "../../../infrastructure/platform/player.js";
import { renderGobangMessage } from "./shared.js";
import { Text, useMessage } from "alemonjs";

// src/features/gobang/handlers/exit.ts
var exit_default = async (event) => {
	const [message] = useMessage(event);
	const userId = getEventUserId(event);
	const room = boardRooms.getRoom(event, GOBANG_GAME);
	if (!room) {
		await message.send(format(Text("没有正在进行的五子棋。")));
		return;
	}
	if (!room.players[userId]) {
		await message.send(format(Text("你还没加入五子棋，不能结束本局。")));
		return;
	}
	const loser = room.players[userId].team;
	const opponent = Object.values(room.players).find((player) => player.team !== loser && player.userId !== "__gobang_ai__" && player.userId !== "__gobang_agent__");
	const winner = room.state.mode === "ai" ? "AI" : room.state.mode === "agent" ? room.players["__gobang_agent__"]?.nickname || "Aichat" : opponent?.nickname || "对方";
	boardRooms.removeRoom(event, GOBANG_GAME);
	gameSession.deactivate(event, GOBANG_GAME);
	if (room.status !== "playing") {
		await sendText(event, "五子棋已结束，房间已关闭。", menuRows("gobang"));
		return;
	}
	room.status = "finished";
	room.winner = loser === "黑" ? "白" : "黑";
	await sendCard(event, await renderGobangMessage(room, `五子棋已结束，${winner}获胜。`));
};

export { exit_default as default };