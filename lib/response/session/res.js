import { gameSession } from "../../services/game-session.js";

// src/response/session/res.ts
var res_default = async (event, next) => {
	const rewritten = gameSession.rewriteActiveCommand(event);
	if (rewritten) event.MessageText = "/" + rewritten;
	if (typeof next === "function") await next();
};

export { res_default as default };