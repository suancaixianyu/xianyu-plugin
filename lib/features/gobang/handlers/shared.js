import { playRows } from "../../../shared/buttons.js";
import { renderBoard } from "../../../infrastructure/render/board.js";
import GobangMap from "../presentation/map.js";
import { getEventNickname, getEventUserId } from "../../../infrastructure/platform/player.js";

// src/features/gobang/handlers/shared.ts
const renderGobangMessage = async (room, title, fallback) => {
	return renderBoard(GobangMap, { room }, playRows("gobang", room.status), title, fallback);
};

export { getEventNickname, getEventUserId, renderGobangMessage };