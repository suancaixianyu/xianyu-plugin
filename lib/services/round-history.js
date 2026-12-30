import { gamePools } from "./game-pools.js";
import { gameLevels } from "../features/minesweeper/domain/levels.js";
import { gameIds } from "../shared/games.js";

// src/services/round-history.ts
const history = /* @__PURE__ */ new Map();
function rememberRound(event, game, state) {
	const id = gameIds.find((key) => key === game);
	if (!id) return;
	const scope = gamePools.getScopeKey(event);
	const rounds = history.get(scope) ?? /* @__PURE__ */ new Map();
	const round = { id };
	if (id === "minesweeper") round.difficulty = Object.entries(gameLevels).find(([, level]) => level.mine === state.mine)?.[0];
	if (id === "sokoban") round.level = state.levelIndex + 1;
	if (id === "gobang") round.versus = state.mode === "versus";
	rounds.delete(id);
	rounds.set(id, round);
	history.delete(scope);
	history.set(scope, rounds);
	if (history.size > 4096) history.delete(history.keys().next().value);
}
function lastRound(event, id) {
	const rounds = history.get(gamePools.getScopeKey(event));
	return id ? rounds?.get(id) : rounds && Array.from(rounds.values()).at(-1);
}
const clearRoundHistory = () => history.clear();

export { clearRoundHistory, lastRound, rememberRound };