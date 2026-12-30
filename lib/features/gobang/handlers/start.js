import { sendCard } from "../../../infrastructure/platform/card.js";
import { boardRooms } from "../../../services/game-room.js";
import { gameSession } from "../../../services/game-session.js";
import { GOBANG_AGENT_USER_ID, GOBANG_AI_USER_ID, GOBANG_GAME, createGobangRoom } from "../domain/state.js";
import { getGameHubStatus } from "../../../services/game-agent.js";
import { getEventNickname, getEventUserId } from "../../../infrastructure/platform/player.js";
import { renderGobangMessage } from "./shared.js";

// src/features/gobang/handlers/start.ts
var start_default = async (event) => {
	const userId = getEventUserId(event);
	const nickname = getEventNickname(event);
	const current = boardRooms.getRoom(event, GOBANG_GAME);
	if (current?.status === "playing" || current?.status === "waiting") {
		if (current.players[userId]) gameSession.activate(event, GOBANG_GAME);
		await sendCard(event, await renderGobangMessage(current, "当前已有五子棋对局进行中"));
		return;
	}
	const hubStatus = await boardRooms.prepareOpening(event, GOBANG_GAME, () => getGameHubStatus(event.guid));
	if (!hubStatus || boardRooms.getRoom(event, "gobang") !== current) return;
	const agent = hubStatus.agents.find((entry) => entry.id === hubStatus.selectedOpponent && entry.ready && entry.games?.includes("gobang"));
	const room = createGobangRoom(agent ? "agent" : "ai");
	room.players[userId] = {
		userId,
		nickname,
		team: "黑",
		meta: { symbol: "X" }
	};
	const opponentId = agent ? GOBANG_AGENT_USER_ID : GOBANG_AI_USER_ID;
	room.players[opponentId] = {
		userId: opponentId,
		nickname: agent?.name || "AI",
		team: "白",
		meta: { symbol: "O" }
	};
	boardRooms.saveRoom(event, GOBANG_GAME, room);
	gameSession.activate(event, GOBANG_GAME);
	const title = agent ? `五子棋开始，${agent.name} 执白棋。它将通过默认工具读取棋局并落子。黑棋先手，发送“/落子 横坐标 纵坐标”，例如“/落子 8 8”。` : "五子棋开始，人机对战，黑棋先手。发送“/落子 横坐标 纵坐标”，例如“/落子 8 8”。";
	await sendCard(event, await renderGobangMessage(room, title));
};

export { start_default as default };