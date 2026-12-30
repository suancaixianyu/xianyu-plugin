import { gamePools } from "../../../services/game-pools.js";
import { gameSession } from "../../../services/game-session.js";
import { bindSingleGameSession, unbindSingleGameSession } from "../../../services/tool-session.js";
import { POINTS24_GAME, createPoints24Game } from "../domain/game.js";

// src/features/points24/services/game.ts
function startRound(event) {
	const current = gamePools.getGame(event, POINTS24_GAME);
	const started = current?.status !== "playing";
	const game = started ? createPoints24Game() : current;
	if (started) {
		gamePools.saveGame(event, POINTS24_GAME, game);
		gameSession.activate(event, POINTS24_GAME);
	}
	bindSingleGameSession(event.guid, POINTS24_GAME, event);
	return {
		started,
		game
	};
}
function endRound(event) {
	gamePools.removeGame(event, POINTS24_GAME);
	gameSession.deactivate(event, POINTS24_GAME);
	unbindSingleGameSession(event, POINTS24_GAME);
}

export { endRound, startRound };