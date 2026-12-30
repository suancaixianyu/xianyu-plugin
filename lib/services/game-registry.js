import { gameSession } from "./game-session.js";

// src/services/game-registry.ts
const games = /* @__PURE__ */ new Map();
const gameRegistry = {
	register(definition) {
		if (games.has(definition.game)) throw new Error(`重复注册游戏 ${definition.game}`);
		games.set(definition.game, definition);
		if (definition.controller) gameSession.registerController(definition.controller);
	},
	list() {
		return [...games.values()];
	},
	get(game) {
		return games.get(game);
	},
	getRoutes() {
		return this.list().flatMap((definition) => definition.routes);
	},
	getCompactRoutes() {
		return this.list().flatMap((definition) => definition.compactRoutes ?? []);
	}
};

export { gameRegistry };