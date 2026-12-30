import { rememberRound } from "../../../services/round-history.js";
import { menuRows, playRows } from "../../../shared/buttons.js";
import { sendCard, sendText } from "../../../infrastructure/platform/card.js";
import { advance } from "../services/game.js";
import { gamePools } from "../../../services/game-pools.js";
import { gameSession } from "../../../services/game-session.js";
import { SOKOBAN_GAME, sokobanLevelCount } from "../domain/game.js";
import { parseSokobanDirections, renderSokobanMessage } from "./shared.js";
import { Text, useMessage } from "alemonjs";

// src/features/sokoban/handlers/move.ts
var move_default = async (event) => {
	const [message] = useMessage(event);
	const game = gamePools.getGame(event, SOKOBAN_GAME);
	if (!game) {
		await sendText(event, "请先开始游戏：/推箱子", menuRows("sokoban"));
		return;
	}
	const directions = parseSokobanDirections(event);
	if (!directions) {
		await message.send(format(Text("请输入移动方向，例如 /推箱子移动 wasd")));
		return;
	}
	const result = advance(game, directions);
	if (!result.moved) {
		gameSession.activate(event, SOKOBAN_GAME);
		await sendText(event, "这一步没有移动成功", playRows("sokoban", "playing"));
		return;
	}
	if (result.won) {
		const nextLevelIndex = game.levelIndex + 1;
		const { nextGame } = result;
		if (nextGame) {
			gamePools.saveGame(event, SOKOBAN_GAME, nextGame);
			gameSession.activate(event, SOKOBAN_GAME);
			await sendCard(event, await renderSokobanMessage(nextGame, `恭喜通过第 ${game.levelIndex + 1} 关，自动进入第 ${nextLevelIndex + 1} 关`));
			return;
		}
		gamePools.saveGame(event, SOKOBAN_GAME, game);
		rememberRound(event, SOKOBAN_GAME, game);
		gameSession.deactivate(event, SOKOBAN_GAME);
		await sendCard(event, await renderSokobanMessage(game, `恭喜你通关了，已完成全部 ${sokobanLevelCount} 关！`));
		return;
	}
	gamePools.saveGame(event, SOKOBAN_GAME, game);
	gameSession.activate(event, SOKOBAN_GAME);
	await sendCard(event, await renderSokobanMessage(game));
};

export { move_default as default };