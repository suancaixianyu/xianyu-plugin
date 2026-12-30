import { rememberRound } from "../../../services/round-history.js";
import { sendText } from "../../../infrastructure/platform/card.js";
import { replayRows } from "../../../shared/buttons.js";
import { endRound } from "../services/game.js";
import { gamePools } from "../../../services/game-pools.js";
import { POINTS24_GAME } from "../domain/game.js";
import { Text, useMessage } from "alemonjs";

// src/features/points24/handlers/exit.ts
var exit_default = async (event) => {
	const [message] = useMessage(event);
	const game = gamePools.getGame(event, POINTS24_GAME);
	if (!game) {
		await message.send(format(Text("当前没有进行中的24点游戏。")));
		return;
	}
	rememberRound(event, POINTS24_GAME, game);
	endRound(event);
	await sendText(event, "24点游戏已结束。", replayRows(POINTS24_GAME));
};

export { exit_default as default };