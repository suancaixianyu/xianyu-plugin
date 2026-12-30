import { rememberRound } from "../../../services/round-history.js";
import { sendText } from "../../../infrastructure/platform/card.js";
import { replayRows } from "../../../shared/buttons.js";
import { gamePools } from "../../../services/game-pools.js";
import { gameSession } from "../../../services/game-session.js";
import { SOKOBAN_GAME } from "../domain/game.js";
import { unbindSingleGameSession } from "../../../services/tool-session.js";
import { Text, useMessage } from "alemonjs";

// src/features/sokoban/handlers/exit.ts
var exit_default = async (event) => {
	const [message] = useMessage(event);
	const game = gamePools.getGame(event, SOKOBAN_GAME);
	if (game) {
		rememberRound(event, SOKOBAN_GAME, game);
		gamePools.removeGame(event, SOKOBAN_GAME);
		unbindSingleGameSession(event, SOKOBAN_GAME);
		gameSession.deactivate(event, SOKOBAN_GAME);
		await sendText(event, "推箱子游戏已结束", replayRows(SOKOBAN_GAME));
		return;
	}
	await message.send(format(Text("没有正在进行的推箱子游戏")));
};

export { exit_default as default };