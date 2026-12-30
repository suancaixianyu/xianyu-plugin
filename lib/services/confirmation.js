import { gamePools } from "./game-pools.js";
import { boardRooms } from "./game-room.js";
import { sendText } from "../infrastructure/platform/card.js";
import { games } from "../shared/games.js";
import { randomUUID } from "node:crypto";

// src/services/confirmation.ts
const pending = /* @__PURE__ */ new Map();
const scope = (event) => JSON.stringify([
	event.Platform,
	gamePools.getScopeKey(event),
	boardRooms.getScopeKey(event)
]);
const clearConfirmations = () => pending.clear();
function requestConfirmation(event, id, level) {
	const room = boardRooms.getRoom(event, id);
	const target = room ?? gamePools.getGame(event, id);
	if (!target || room && !room.players[String(event.UserId)]) return sendText(event, "没有可操作的本人对局。");
	const now = Date.now();
	for (const [key, item] of pending) if (item.expires <= now) pending.delete(key);
	const token = randomUUID().slice(0, 8);
	pending.set(scope(event), {
		id,
		level,
		target: new WeakRef(target),
		status: room?.status,
		expires: now + 6e4,
		token
	});
	const text = `确定要${level ? `重置进度并开始推箱子第 ${level} 关` : room?.status === "playing" ? `认输并结束${games[id].name}` : `结束${games[id].name}`}吗？`;
	return sendText(event, event.Platform === "qq-bot" ? text : `${text}\n/确认操作 ${token}\n/取消操作 ${token}`, [[["确认", `/确认操作 ${token}`], ["取消", `/取消操作 ${token}`]]]);
}
function consumeConfirmation(event, token) {
	const key = scope(event);
	const item = pending.get(key);
	if (!item || item.token !== token) return;
	pending.delete(key);
	const room = boardRooms.getRoom(event, item.id);
	const target = room ?? gamePools.getGame(event, item.id);
	if (target && item.expires > Date.now() && target === item.target.deref() && room?.status === item.status) return item;
}

export { clearConfirmations, consumeConfirmation, requestConfirmation };