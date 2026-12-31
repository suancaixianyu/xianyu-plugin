import { GOBANG_GAME } from "./domain/state.js";
import { movePattern } from "./domain/parser.js";

// src/features/gobang/index.ts
const gobangCommandController = {
	game: GOBANG_GAME,
	rewriteCommand(event) {
		const text = String(event.MessageText ?? "").trim().replace(/^(?:\/\s*)/, "");
		if (movePattern.test(text)) return text.startsWith("五子棋") ? text : `五子棋${text}`;
		return null;
	}
};
const gobangGameDefinition = {
	game: GOBANG_GAME,
	controller: gobangCommandController,
	compactRoutes: [
		{
			pattern: /^\/(?:开始)?五子棋$/,
			importer: () => import("./handlers/start.js")
		},
		{
			pattern: /^\/(?:发起|加入)五子棋$/,
			importer: () => import("./handlers/join.js")
		},
		{
			pattern: new RegExp("^/" + movePattern.source.slice(1), movePattern.flags),
			importer: () => import("./handlers/move.js")
		}
	],
	routes: [
		{
			aliases: ["五子棋", "开始五子棋"],
			importer: () => import("./handlers/start.js")
		},
		{
			aliases: ["发起五子棋", "加入五子棋"],
			importer: () => import("./handlers/join.js")
		},
		{
			aliases: ["结束五子棋", "退出五子棋"],
			importer: () => import("./handlers/exit.js")
		},
		{
			aliases: ["五子棋帮助"],
			importer: () => import("./handlers/help.js")
		},
		{
			aliases: ["五子棋落子"],
			importer: () => import("./handlers/move.js")
		}
	]
};

export { gobangCommandController, gobangGameDefinition };