import { playRows } from "../../../shared/buttons.js";
import { renderBoard } from "../../../infrastructure/render/board.js";
import GobangMap from "../presentation/map.js";
import { getEventNickname, getEventUserId } from "../../../infrastructure/platform/player.js";

// src/features/gobang/handlers/shared.ts
const renderGobangMessage = async (room, title) => {
	return renderBoard(GobangMap, { room }, playRows("gobang", room.status), title);
};
const getTeamUserId = (room, team) => {
	return Object.values(room.players).find((player) => player.team === team)?.userId;
};

export { getEventNickname, getEventUserId, getTeamUserId, renderGobangMessage };