import { POINTS24_GAME } from "./domain/game.js";

// src/features/points24/index.ts
const answerCommandPattern = /^(解|答题|答|=)\s*(.+)$/i;
const explicitAnswerPattern = /^(?:[!！/#＃]\s*)?(24点解|24点答|24点答题)\s+(.+)$/i;
const createRewriteCommand = (command, expression) => {
	if (command === "=") return `24点解 ${expression}`;
	return `24点${command} ${expression}`;
};
const points24CommandController = {
	game: POINTS24_GAME,
	rewriteCommand(event) {
		const match = String(event.MessageText ?? "").trim().replace(/^(?:[!！/#＃]\s*)/, "").match(answerCommandPattern);
		if (!match) return null;
		const [, command, expression] = match;
		return createRewriteCommand(command, expression.trim());
	}
};
const points24GameDefinition = {
	game: POINTS24_GAME,
	controller: points24CommandController,
	compactRoutes: [{
		pattern: explicitAnswerPattern,
		importer: () => import("./handlers/answer.js")
	}],
	routes: [
		{
			aliases: [
				"开始24点",
				"24点",
				"二十四点"
			],
			importer: () => import("./handlers/start.js")
		},
		{
			aliases: [
				"结束24点",
				"退出24点",
				"关闭24点"
			],
			importer: () => import("./handlers/exit.js")
		},
		{
			aliases: [
				"24点帮助",
				"二十四点帮助",
				"24点说明"
			],
			importer: () => import("./handlers/help.js")
		},
		{
			aliases: [
				"24点解",
				"24点答",
				"24点答题"
			],
			importer: () => import("./handlers/answer.js")
		}
	]
};

export { points24CommandController, points24GameDefinition };