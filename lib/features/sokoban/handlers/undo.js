import { menuRows, playRows } from "../../../shared/buttons.js";
import { sendCard, sendText } from "../../../infrastructure/platform/card.js";
import { gamePools } from "../../../services/game-pools.js";
import { gameSession } from "../../../services/game-session.js";
import { SOKOBAN_GAME, undoSokoban } from "../domain/game.js";
import { renderSokobanMessage } from "./shared.js";

// src/features/sokoban/handlers/undo.ts
var undo_default = async (event, next) => {
	const game = gamePools.getGame(event, SOKOBAN_GAME);
	if (!game) {
		if (/推箱子撤回/.test(event.MessageText)) return sendText(event, "请先开始推箱子。", menuRows("sokoban"));
		if (typeof next === "function") await next();
		return;
	}
	if (!undoSokoban(game)) {
		gameSession.activate(event, SOKOBAN_GAME);
		await sendText(event, "已经是初始状态，不能继续撤回。", playRows("sokoban", "playing"));
		return;
	}
	gamePools.saveGame(event, SOKOBAN_GAME, game);
	gameSession.activate(event, SOKOBAN_GAME);
	await sendCard(event, await renderSokobanMessage(game));
};

export { undo_default as default };