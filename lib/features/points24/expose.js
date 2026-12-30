import { endRound, startRound } from "./services/game.js";
import { gamePools } from "../../services/game-pools.js";
import { POINTS24_GAME, evaluatePoints24Answer } from "./domain/game.js";
import { identity, singleSession } from "../../services/tool-session.js";

// src/features/points24/expose.ts
const snapshotPoints24 = (guid, game) => ({
	game: POINTS24_GAME,
	guid,
	status: game.status,
	cards: [...game.cards],
	title: game.title,
	elapsedSeconds: Math.floor((Date.now() - game.startTime) / 1e3)
});
const points24Snapshot = (input) => {
	const scope = singleSession(input, POINTS24_GAME);
	if ("error" in scope) return null;
	const game = gamePools.getGame(scope.event, POINTS24_GAME);
	return game ? snapshotPoints24(scope.guid, game) : null;
};
const points24Start = (input) => {
	const scope = identity(input);
	if ("error" in scope) return {
		ok: false,
		error: scope.error
	};
	const { started, game } = startRound(scope.event);
	return {
		ok: true,
		started,
		snapshot: snapshotPoints24(scope.guid, game)
	};
};
const points24Action = (input) => {
	const scope = singleSession(input, POINTS24_GAME);
	if ("error" in scope) return {
		ok: false,
		error: scope.error
	};
	const game = gamePools.getGame(scope.event, POINTS24_GAME);
	if (!game) return {
		ok: false,
		error: "当前没有进行中的24点游戏"
	};
	const result = evaluatePoints24Answer(game.cards, String(input.expression ?? ""));
	if (result.ok && result.solved) endRound(scope.event);
	return {
		...result,
		snapshot: result.ok && result.solved ? null : snapshotPoints24(scope.guid, game)
	};
};
const points24Exit = (input) => {
	const scope = singleSession(input, POINTS24_GAME);
	if ("error" in scope) return {
		ok: false,
		error: scope.error
	};
	const ended = Boolean(gamePools.getGame(scope.event, POINTS24_GAME));
	endRound(scope.event);
	return {
		ok: true,
		ended
	};
};

export { points24Action, points24Exit, points24Snapshot, points24Start };