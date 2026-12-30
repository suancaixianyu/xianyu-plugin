import { gamePools } from "@src/services/game-pools";
import type { Game, ScopedEvent } from "@src/shared/types";
import { MINESWEEPER_GAME } from "../domain/game";

/** 记录每个会话当前由 AI 接管的扫雷玩家作用域；AI 后续操作必须使用同一作用域。 */
const minesweeperScopes = new Map<string, ScopedEvent>();
export const bindMinesweeperSession = (guid: string | undefined, event: ScopedEvent) => {
  const safeGuid = String(guid ?? "").trim();
  if (!safeGuid) return;
  minesweeperScopes.set(safeGuid, {
    ...event,
    guid: safeGuid,
  });
};

/** 用户结束扫雷时清理 AI 接管的作用域，避免留下已失效的玩家作用域。 */
export const unbindMinesweeperSession = (guid: string | undefined, event: ScopedEvent) => {
  const safeGuid = String(guid ?? "").trim();
  if (!safeGuid) return;
  const bound = minesweeperScopes.get(safeGuid);
  if (bound && gamePools.getScopeKey(bound) === gamePools.getScopeKey(event)) {
    minesweeperScopes.delete(safeGuid);
  }
};

export const getMinesweeperGame = (guid: string) => {
  const event = minesweeperScopes.get(guid);
  if (!event) return undefined;
  return gamePools.getGame<Game>(event, MINESWEEPER_GAME);
};

/**
 * 解析扫雷玩家作用域：优先使用宿主注入的真实会话，其次复用插件记录的会话。
 * 宿主注入优先，是为了让 AI 新建的对局落在当前真实会话作用域，
 * 而不是上一次 /扫雷 留下的旧作用域。
 */
export const resolveMinesweeperSession = (
  guid: string,
  session?: ScopedEvent,
): { event: ScopedEvent } | { error: string } => {
  const injected = session && session.UserId ? { ...session, guid } : undefined;
  const event = injected ?? minesweeperScopes.get(guid);
  if (!event?.UserId) {
    return {
      error: "当前会话缺少扫雷玩家作用域，请先调用 minesweeper_start 开始对局。",
    };
  }
  return { event };
};

export const sessionKeyOf = gamePools.getScopeKey;

/**
 * 解析当前实际持有的扫雷作用域：会话里只有一张棋盘，
 * 所以先看宿主注入的作用域，再回退到插件记录的接管作用域。
 */
export const resolveActiveMinesweeperSession = (
  guid: string,
  session?: ScopedEvent,
): { event: ScopedEvent; game: Game } | { error: string } => {
  const candidates: ScopedEvent[] = [];
  if (session?.UserId) candidates.push({ ...session, guid });
  const bound = minesweeperScopes.get(guid);
  if (bound) candidates.push(bound);
  const seen = new Set<string>();
  for (const event of candidates) {
    const key = sessionKeyOf(event);
    if (seen.has(key)) continue;
    seen.add(key);
    const game = gamePools.getGame<Game>(event, MINESWEEPER_GAME);
    if (!game) continue;
    if (game.state !== "playing") {
      return {
        error: "当前扫雷对局已经结束，请按快照确认结果，或用 minesweeper_start 开始新的一局。",
      };
    }
    return { event, game };
  }
  return {
    error: "当前没有可由 AI 操作的扫雷对局，请先调用 minesweeper_start 开始一局。",
  };
};

export const clearMinesweeperScopes = () => minesweeperScopes.clear();
