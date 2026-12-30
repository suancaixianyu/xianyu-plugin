import { createSokobanGame, moveSokoban } from "../domain/game.js";

// src/features/sokoban/services/game.ts
function advance(game, directions) {
	const result = moveSokoban(game, directions);
	const nextGame = result.moved && result.won ? createSokobanGame(game.levelIndex + 1) : null;
	return {
		...result,
		nextGame
	};
}

export { advance };