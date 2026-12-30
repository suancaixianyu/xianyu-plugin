import type { ScopedEvent, Game } from "@src/shared/types";
import { gamePools } from "./game-pools";
import { gameLevels } from "@src/features/minesweeper/domain/levels";
import { gameIds, type GameId } from "@src/shared/games";

// 仅保存开局所需参数，不留存旧棋盘或手牌。
type Round = { id: GameId; level?: number; difficulty?: string; versus?: boolean };
const history = new Map<string, Map<GameId, Round>>();
export function rememberRound(event: ScopedEvent, game: string, state: unknown) {
  const id = gameIds.find((key) => key === game);
  if (!id) return;
  const scope = gamePools.getScopeKey(event);
  const rounds = history.get(scope) ?? new Map<GameId, Round>();
  const round: Round = { id };
  if (id === "minesweeper")
    round.difficulty = Object.entries(gameLevels).find(
      ([, level]) => level.mine === (state as Game).mine,
    )?.[0];
  if (id === "sokoban") round.level = (state as { levelIndex: number }).levelIndex + 1;
  if (id === "gobang") round.versus = (state as { mode: string }).mode === "versus";
  rounds.delete(id);
  rounds.set(id, round);
  history.delete(scope);
  history.set(scope, rounds);
  if (history.size > 4096) history.delete(history.keys().next().value!);
}
export function lastRound(event: ScopedEvent, id?: GameId) {
  const rounds = history.get(gamePools.getScopeKey(event));
  return id ? rounds?.get(id) : rounds && Array.from(rounds.values()).at(-1);
}
export const clearRoundHistory = () => history.clear();
