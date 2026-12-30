import { gamePools } from "../../../services/game-pools.js";
import { gameSession } from "../../../services/game-session.js";
import { TEMPLATE_GAME } from "../domain/game.js";
import { Text, useMessage } from "alemonjs";

// src/features/template-game/handlers/start.ts
const createTemplateState = () => ({
	step: 0,
	startedAt: Date.now(),
	lastInput: null,
	status: "playing"
});
var start_default = async (event) => {
	const [message] = useMessage(event);
	const current = gamePools.getGame(event, TEMPLATE_GAME);
	if (current?.status === "playing") {
		gameSession.activate(event, TEMPLATE_GAME);
		await message.send(format(Text(`示例游戏进行中，当前已操作 ${current.step} 次`)));
		return;
	}
	const state = createTemplateState();
	gamePools.saveGame(event, TEMPLATE_GAME, state);
	gameSession.activate(event, TEMPLATE_GAME);
	await message.send(format(Text("示例游戏已开始，发送“/操作 任何内容”体验会话接管。")));
};

export { start_default as default };