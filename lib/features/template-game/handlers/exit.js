import { gamePools } from "../../../services/game-pools.js";
import { gameSession } from "../../../services/game-session.js";
import { TEMPLATE_GAME } from "../domain/game.js";
import { Text, useMessage } from "alemonjs";

// src/features/template-game/handlers/exit.ts
var exit_default = async (event) => {
	const [message] = useMessage(event);
	const state = gamePools.getGame(event, TEMPLATE_GAME);
	if (!state) {
		await message.send(format(Text("当前没有进行中的示例游戏")));
		return;
	}
	state.status = "finished";
	gamePools.removeGame(event, TEMPLATE_GAME);
	gameSession.deactivate(event, TEMPLATE_GAME);
	await message.send(format(Text("示例游戏已结束")));
};

export { exit_default as default };