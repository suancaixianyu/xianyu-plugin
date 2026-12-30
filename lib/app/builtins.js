import { gameRegistry } from "../services/game-registry.js";
import { minesweeperGameDefinition } from "../features/minesweeper/index.js";
import { points24GameDefinition } from "../features/points24/index.js";
import { sokobanGameDefinition } from "../features/sokoban/index.js";
import { chineseChessGameDefinition } from "../features/chinese-chess/index.js";
import { gobangGameDefinition } from "../features/gobang/index.js";
import { animalChessGameDefinition } from "../features/animal-chess/index.js";

// src/app/builtins.ts
for (const game of [
	minesweeperGameDefinition,
	points24GameDefinition,
	sokobanGameDefinition,
	chineseChessGameDefinition,
	gobangGameDefinition,
	animalChessGameDefinition
]) gameRegistry.register(game);

export {  };