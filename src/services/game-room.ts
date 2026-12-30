import { rememberRound } from "@src/services/round-history";
import { gameSession } from "./game-session";
import type { GameType, ScopedEvent } from "@src/shared/types";

export interface BoardRoomPlayer<TMeta = unknown> {
  userId: string;
  nickname: string;
  team: string;
  meta?: TMeta;
}

export interface BoardRoom<TState = unknown, TPlayerMeta = unknown> {
  game: GameType;
  status: "waiting" | "playing" | "finished";
  players: Record<string, BoardRoomPlayer<TPlayerMeta>>;
  state: TState;
  history: TState[];
  turn?: string;
  winner?: string;
  createdAt: number;
  updatedAt: number;
}

const buildRoomScopeKey = (event: ScopedEvent) => {
  const guid = String(event.guid ?? "").trim();
  if (guid) {
    return `guid:${guid}`;
  }

  if (event.IsPrivate) {
    return `private:${event.UserId ?? "anonymous"}`;
  }

  return `space:${event.ChannelId ?? event.GuildId ?? event.SpaceId ?? "global"}`;
};

const rooms = new Map<string, BoardRoom>();

const openings = new Map<string, symbol>();

function releasePlayers(event: ScopedEvent, game: GameType, room: BoardRoom) {
  for (const player of Object.values(room.players)) {
    rememberRound({ ...event, UserId: player.userId }, game, room.state);
    gameSession.deactivate({ ...event, UserId: player.userId }, game);
  }
}

export const boardRooms = {
  clear() {
    rooms.clear();
    openings.clear();
  },
  // 等待对手信息时不锁住房间。任何建房、移除或卸载都会使旧开局失效。
  async prepareOpening<T>(event: ScopedEvent, game: GameType, load: () => Promise<T>) {
    const key = `${buildRoomScopeKey(event)}:${game}`;
    if (openings.has(key)) return;
    const ticket = Symbol();
    openings.set(key, ticket);
    try {
      const result = await load();
      return openings.get(key) === ticket ? result : undefined;
    } finally {
      if (openings.get(key) === ticket) openings.delete(key);
    }
  },
  getScopeKey: buildRoomScopeKey,
  getRoom: <TState, TPlayerMeta = unknown>(event: ScopedEvent, game: GameType) => {
    const scopeKey = buildRoomScopeKey(event);
    return rooms.get(`${scopeKey}:${game}`) as BoardRoom<TState, TPlayerMeta> | undefined;
  },
  getRoomByGuid: <TState, TPlayerMeta = unknown>(guid: string, game: GameType) => {
    return rooms.get(`guid:${guid}:${game}`) as BoardRoom<TState, TPlayerMeta> | undefined;
  },
  saveRoom: <TState, TPlayerMeta = unknown>(
    event: ScopedEvent,
    game: GameType,
    room: BoardRoom<TState, TPlayerMeta>,
  ) => {
    const scopeKey = buildRoomScopeKey(event);
    room.updatedAt = Date.now();
    openings.delete(`${scopeKey}:${game}`);
    rooms.set(`${scopeKey}:${game}`, room as BoardRoom);
    if (room.status === "finished") releasePlayers(event, game, room);
    return room;
  },
  removeRoom: (event: ScopedEvent, game: GameType) => {
    const scopeKey = buildRoomScopeKey(event);
    const key = `${scopeKey}:${game}`;
    const room = rooms.get(key);
    if (room) releasePlayers(event, game, room);
    openings.delete(key);
    rooms.delete(key);
  },
  saveRoomByGuid: <TState, TPlayerMeta = unknown>(
    guid: string,
    game: GameType,
    room: BoardRoom<TState, TPlayerMeta>,
  ) => {
    room.updatedAt = Date.now();
    openings.delete(`guid:${guid}:${game}`);
    rooms.set(`guid:${guid}:${game}`, room as BoardRoom);
    return room;
  },
};

export const roomPlayers = (room: BoardRoom) =>
  Object.values(room.players).map((player) => ({
    userId: player.userId,
    nickname: player.nickname,
    team: player.team,
  }));
