import { gamePools } from "../../../services/game-pools.js";
import { gameSession } from "../../../services/game-session.js";
import { TEMPLATE_GAME } from "../domain/game.js";
import { Text, useMessage } from "alemonjs";

// src/features/template-game/handlers/action.ts
const extractInput = (event) => {
	const routeArgs = event.__route?.parsedArgs?.join(" ")?.trim();
	if (routeArgs) return routeArgs;
	return String(event.MessageText ?? "").replace(/^(?:[!！/#＃]\s*)?/, "").replace(/^(?:示例操作|模板操作)\s*/, "").trim() || "未提供内容";
};
var action_default = async (event) => {
	const [message] = useMessage(event);
	const state = gamePools.getGame(event, TEMPLATE_GAME);
	if (!state || state.status !== "playing") {
		await message.send(format(Text("请先开始示例游戏：/示例游戏")));
		return;
	}
	const input = extractInput(event);
	state.step += 1;
	state.lastInput = input;
	gameSession.activate(event, TEMPLATE_GAME);
	await message.send(format(Text(`示例游戏收到：${input}，当前第 ${state.step} 步`)));
};

export { action_default as default };