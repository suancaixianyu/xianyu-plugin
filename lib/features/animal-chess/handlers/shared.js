import { playRows } from "../../../shared/buttons.js";
import { renderBoard } from "../../../infrastructure/render/board.js";
import AnimalChessMap from "../presentation/map.js";
import { getEventNickname, getEventUserId } from "../../../infrastructure/platform/player.js";

// src/features/animal-chess/handlers/shared.ts
const parseRequestedTeam = (event) => {
	return String(event.MessageText ?? "").trim().match(/[红蓝]/)?.[0] ?? null;
};
const renderAnimalChessMessage = async (room, title) => {
	return renderBoard(AnimalChessMap, { room }, playRows("animal-chess", room.status), title);
};

export { getEventNickname, getEventUserId, parseRequestedTeam, renderAnimalChessMessage };