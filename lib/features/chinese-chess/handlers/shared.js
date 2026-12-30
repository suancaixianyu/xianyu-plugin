import { playRows } from "../../../shared/buttons.js";
import { renderBoard } from "../../../infrastructure/render/board.js";
import ChineseChessMap from "../presentation/map.js";
import { getEventNickname, getEventUserId } from "../../../infrastructure/platform/player.js";

// src/features/chinese-chess/handlers/shared.ts
const parseRequestedTeam = (event) => {
	return String(event.MessageText ?? "").trim().match(/[黑红]/)?.[0] ?? null;
};
const renderChineseChessMessage = async (room, title) => {
	return renderBoard(ChineseChessMap, {
		room,
		viewTeam: room.state.current
	}, playRows("chinese-chess", room.status, !!room.undoRequest), title);
};

export { getEventNickname, getEventUserId, parseRequestedTeam, renderChineseChessMessage };