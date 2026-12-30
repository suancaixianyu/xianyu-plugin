import { playRows } from "../../../shared/buttons.js";
import { renderBoard } from "../../../infrastructure/render/board.js";
import SokobanMap from "../presentation/map.js";

// src/features/sokoban/handlers/shared.ts
const renderSokobanMessage = async (game, title) => {
	return renderBoard(SokobanMap, { game }, playRows("sokoban", game.status === "win" ? "finished" : "playing"), title);
};
const parseSokobanLevelNumber = (event) => {
	const routeArgs = event.__route?.parsedArgs?.join(" ") ?? "";
	const match = `${event.MessageText ?? ""} ${routeArgs}`.match(/\d+/);
	return match ? Number(match[0]) : 1;
};
const parseSokobanDirections = (event) => {
	return ((event.__route?.parsedArgs?.join(" ") ?? "") || event.MessageText || "").match(/[wasd]+/i)?.[0] ?? "";
};

export { parseSokobanDirections, parseSokobanLevelNumber, renderSokobanMessage };