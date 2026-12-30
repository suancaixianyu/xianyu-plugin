import { sendCard } from "../../../infrastructure/platform/card.js";
import { gamePools } from "../../../services/game-pools.js";
import { gameSession } from "../../../services/game-session.js";
import { SOKOBAN_GAME, createSokobanGame, sokobanLevelCount } from "../domain/game.js";
import { bindSingleGameSession } from "../../../services/tool-session.js";
import { parseSokobanLevelNumber, renderSokobanMessage } from "./shared.js";
import { Text, useMessage } from "alemonjs";

// src/features/sokoban/handlers/start.ts
var start_default = async (event) => {
	const [message] = useMessage(event);
	const current = gamePools.getGame(event, SOKOBAN_GAME);
	if (current?.status === "playing") {
		bindSingleGameSession(event.guid, SOKOBAN_GAME, event);
		gameSession.activate(event, SOKOBAN_GAME);
		await sendCard(event, await renderSokobanMessage(current, "当前已有推箱子游戏进行中"));
		return;
	}
	const levelNumber = parseSokobanLevelNumber(event);
	const levelIndex = levelNumber - 1;
	const game = createSokobanGame(levelIndex);
	if (!game) {
		await message.send(format(Text(`没有第 ${levelNumber} 关，目前共有 ${sokobanLevelCount} 关。`)));
		return;
	}
	gamePools.saveGame(event, SOKOBAN_GAME, game);
	bindSingleGameSession(event.guid, SOKOBAN_GAME, event);
	gameSession.activate(event, SOKOBAN_GAME);
	await sendCard(event, await renderSokobanMessage(game, `推箱子开始：第 ${levelNumber} 关`));
};

export { start_default as default };