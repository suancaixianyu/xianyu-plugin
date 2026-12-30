import { rememberRound } from "./round-history.js";
import { gameSession } from "./game-session.js";

// src/services/game-room.ts
const buildRoomScopeKey = (event) => {
	const guid = String(event.guid ?? "").trim();
	if (guid) return `guid:${guid}`;
	if (event.IsPrivate) return `private:${event.UserId ?? "anonymous"}`;
	return `space:${event.ChannelId ?? event.GuildId ?? event.SpaceId ?? "global"}`;
};
const rooms = /* @__PURE__ */ new Map();
const openings = /* @__PURE__ */ new Map();
function releasePlayers(event, game, room) {
	for (const player of Object.values(room.players)) {
		rememberRound({
			...event,
			UserId: player.userId
		}, game, room.state);
		gameSession.deactivate({
			...event,
			UserId: player.userId
		}, game);
	}
}
const boardRooms = {
	clear() {
		rooms.clear();
		openings.clear();
	},
	async prepareOpening(event, game, load) {
		const key = `${buildRoomScopeKey(event)}:${game}`;
		if (openings.has(key)) return;
		const ticket = Symbol();
		openings.set(key, ticket);
		try {
			const result = await load();
			return openings.get(key) === ticket ? result : void 0;
		} finally {
			if (openings.get(key) === ticket) openings.delete(key);
		}
	},
	getScopeKey: buildRoomScopeKey,
	getRoom: (event, game) => {
		const scopeKey = buildRoomScopeKey(event);
		return rooms.get(`${scopeKey}:${game}`);
	},
	getRoomByGuid: (guid, game) => {
		return rooms.get(`guid:${guid}:${game}`);
	},
	saveRoom: (event, game, room) => {
		const scopeKey = buildRoomScopeKey(event);
		room.updatedAt = Date.now();
		openings.delete(`${scopeKey}:${game}`);
		rooms.set(`${scopeKey}:${game}`, room);
		if (room.status === "finished") releasePlayers(event, game, room);
		return room;
	},
	removeRoom: (event, game) => {
		const key = `${buildRoomScopeKey(event)}:${game}`;
		const room = rooms.get(key);
		if (room) releasePlayers(event, game, room);
		openings.delete(key);
		rooms.delete(key);
	},
	saveRoomByGuid: (guid, game, room) => {
		room.updatedAt = Date.now();
		openings.delete(`guid:${guid}:${game}`);
		rooms.set(`guid:${guid}:${game}`, room);
		return room;
	}
};
const roomPlayers = (room) => Object.values(room.players).map((player) => ({
	userId: player.userId,
	nickname: player.nickname,
	team: player.team
}));

export { boardRooms, roomPlayers };