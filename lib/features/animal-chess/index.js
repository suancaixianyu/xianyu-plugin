import { ANIMAL_CHESS_GAME, animalMovePattern } from "./domain/game.js";

// src/features/animal-chess/index.ts
const animalChessCommandController = {
	game: ANIMAL_CHESS_GAME,
	rewriteCommand(event) {
		const text = String(event.MessageText ?? "").trim().replace(/^(?:\/\s*)/, "");
		if (animalMovePattern.test(text)) return text.startsWith("斗兽棋") || text.startsWith("动物棋") ? text : `斗兽棋${text}`;
		return null;
	}
};
const animalChessGameDefinition = {
	game: ANIMAL_CHESS_GAME,
	controller: animalChessCommandController,
	compactRoutes: [{
		pattern: /^\/(?:发起|加入)(?:斗兽|动物)棋\s*[红蓝]?$/,
		importer: () => import("./handlers/join.js")
	}, {
		pattern: new RegExp("^/" + animalMovePattern.source.slice(1), animalMovePattern.flags),
		importer: () => import("./handlers/move.js")
	}],
	routes: [
		{
			aliases: [
				"发起斗兽棋",
				"加入斗兽棋",
				"发起动物棋",
				"加入动物棋"
			],
			importer: () => import("./handlers/join.js")
		},
		{
			aliases: ["斗兽棋移动", "动物棋移动"],
			importer: () => import("./handlers/move.js")
		},
		{
			aliases: [
				"结束斗兽棋",
				"退出斗兽棋",
				"结束动物棋"
			],
			importer: () => import("./handlers/exit.js")
		},
		{
			aliases: ["斗兽棋帮助", "动物棋帮助"],
			importer: () => import("./handlers/help.js")
		}
	]
};

export { animalChessCommandController, animalChessGameDefinition };