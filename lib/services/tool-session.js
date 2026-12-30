import { gamePools } from "./game-pools.js";

// src/services/tool-session.ts
const singleScopes = /* @__PURE__ */ new Map();
const singleKey = (guid, game) => `${guid}:${game}`;
const identity = (input) => {
	const guid = String(input.guid ?? "").trim();
	const userId = String(input.session?.UserId ?? "").trim();
	if (!guid || !userId) return { error: "需要当前会话的 guid 和 session.UserId" };
	return {
		guid,
		event: {
			...input.session,
			guid,
			UserId: userId
		}
	};
};
const singleSession = (input, game) => {
	const guid = String(input.guid ?? "").trim();
	if (!guid) return { error: "当前会话缺少 guid" };
	if (input.session?.UserId) return {
		guid,
		event: {
			...input.session,
			guid
		}
	};
	const event = singleScopes.get(singleKey(guid, game));
	return event ? {
		guid,
		event
	} : { error: "缺少玩家作用域，请提供 session.UserId" };
};
const bindSingleGameSession = (guid, game, event) => {
	const safeGuid = String(guid ?? "").trim();
	if (safeGuid) singleScopes.set(singleKey(safeGuid, game), {
		...event,
		guid: safeGuid
	});
};
const unbindSingleGameSession = (event, game) => {
	const key = singleKey(String(event.guid ?? "").trim(), game);
	const bound = singleScopes.get(key);
	if (bound && gamePools.getScopeKey(bound) === gamePools.getScopeKey(event)) singleScopes.delete(key);
};
const clearToolSessions = () => singleScopes.clear();

export { bindSingleGameSession, clearToolSessions, identity, singleSession, unbindSingleGameSession };