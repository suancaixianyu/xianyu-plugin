import { menuRows } from "../../../shared/buttons.js";
import { sendCard, sendText } from "../../../infrastructure/platform/card.js";
import { requestConfirmation } from "../../../services/confirmation.js";
import { gamePools } from "../../../services/game-pools.js";
import { gameSession } from "../../../services/game-session.js";
import { SOKOBAN_GAME, createSokobanGame, sokobanLevelCount } from "../domain/game.js";
import { bindSingleGameSession } from "../../../services/tool-session.js";
import { parseSokobanLevelNumber, renderSokobanMessage } from "./shared.js";

// src/features/sokoban/handlers/start.ts
var start_default = async (event) => {
	const levelNumber = parseSokobanLevelNumber(event);
	const current = gamePools.getGame(event, SOKOBAN_GAME);
	if (current?.status === "playing") {
		if (/\d/.test(event.MessageText) && levelNumber !== current.levelIndex + 1) {
			if (levelNumber < 1 || levelNumber > sokobanLevelCount) return sendText(event, "关卡不存在。", menuRows("sokoban"));
			return requestConfirmation(event, "sokoban", levelNumber);
		}
		bindSingleGameSession(event.guid, SOKOBAN_GAME, event);
		gameSession.activate(event, SOKOBAN_GAME);
		await sendCard(event, await renderSokobanMessage(current));
		return;
	}
	return openLevel(event, levelNumber);
};
async function openLevel(event, levelNumber) {
	const levelIndex = levelNumber - 1;
	const game = createSokobanGame(levelIndex);
	if (!game) {
		await sendText(event, `没有第 ${levelNumber} 关，目前共有 ${sokobanLevelCount} 关。`, menuRows("sokoban"));
		return;
	}
	gamePools.saveGame(event, SOKOBAN_GAME, game);
	bindSingleGameSession(event.guid, SOKOBAN_GAME, event);
	gameSession.activate(event, SOKOBAN_GAME);
	await sendCard(event, await renderSokobanMessage(game));
}

export { start_default as default, openLevel };