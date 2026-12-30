import { endRound } from "../services/game.js";
import { gamePools } from "../../../services/game-pools.js";
import { POINTS24_GAME } from "../domain/game.js";
import { Text, useMessage } from "alemonjs";

// src/features/points24/handlers/exit.ts
var exit_default = async (event) => {
	const [message] = useMessage(event);
	if (!gamePools.getGame(event, "points24")) {
		await message.send(format(Text("当前没有进行中的24点游戏。")));
		return;
	}
	endRound(event);
	await message.send(format(Text("24点游戏已结束。")));
};

export { exit_default as default };