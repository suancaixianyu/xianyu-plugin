import { sendCard } from "../../../infrastructure/platform/card.js";
import { gamePools } from "../../../services/game-pools.js";
import { gameSession } from "../../../services/game-session.js";
import { SOKOBAN_GAME, undoSokoban } from "../domain/game.js";
import { renderSokobanMessage } from "./shared.js";
import { Text, useMessage } from "alemonjs";

// src/features/sokoban/handlers/undo.ts
var undo_default = async (event, next) => {
	const [message] = useMessage(event);
	const game = gamePools.getGame(event, SOKOBAN_GAME);
	if (!game) {
		if (typeof next === "function") await next();
		return;
	}
	if (!undoSokoban(game)) {
		gameSession.activate(event, SOKOBAN_GAME);
		await message.send(format(Text("已经是初始状态，不能继续撤回。")));
		return;
	}
	gamePools.saveGame(event, SOKOBAN_GAME, game);
	gameSession.activate(event, SOKOBAN_GAME);
	await sendCard(event, await renderSokobanMessage(game, "已撤回一步"));
};

export { undo_default as default };