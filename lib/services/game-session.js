import { gamePools } from "./game-pools.js";

// src/services/game-session.ts
const controllers = /* @__PURE__ */ new Map();
const gameSession = {
	registerController(controller) {
		controllers.set(controller.game, controller);
	},
	activate(event, game) {
		gamePools.setSessionMeta(event, { activeGame: game });
	},
	deactivate(event, game) {
		const meta = gamePools.getSessionMeta(event);
		if (!meta?.activeGame) return;
		if (game && meta.activeGame !== game) return;
		gamePools.clearSessionMeta(event);
	},
	getActiveGame(event) {
		return gamePools.getSessionMeta(event)?.activeGame;
	},
	rewriteActiveCommand(event) {
		const text = String(event.MessageText ?? "").trim();
		if (!text.startsWith("/") && !/^(?:[wasd]+|\d+\s+\d+|[a-j]\s*\d\s*[a-j]\s*\d|(?:前|后)?\s*[車车馬马象相士仕将帅炮兵卒]\s*[一二三四五六七八九十壹贰叁肆伍陆柒捌玖拾\d]\s*[进退平]\s*[一二三四五六七八九十壹贰叁肆伍陆柒捌玖拾\d]|同意|拒绝)$/i.test(text)) return null;
		const activeGame = gamePools.getSessionMeta(event)?.activeGame;
		if (!activeGame) return null;
		const controller = controllers.get(activeGame);
		if (!controller) return null;
		return controller.rewriteCommand(event);
	}
};

export { gameSession };