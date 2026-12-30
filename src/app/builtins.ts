import { gameRegistry } from "@src/services/game-registry";
import { minesweeperGameDefinition } from "@src/features/minesweeper";
import { points24GameDefinition } from "@src/features/points24";
import { sokobanGameDefinition } from "@src/features/sokoban";
import { chineseChessGameDefinition } from "@src/features/chinese-chess";
import { gobangGameDefinition } from "@src/features/gobang";
import { animalChessGameDefinition } from "@src/features/animal-chess";

for (const game of [
  minesweeperGameDefinition,
  points24GameDefinition,
  sokobanGameDefinition,
  chineseChessGameDefinition,
  gobangGameDefinition,
  animalChessGameDefinition,
]) {
  gameRegistry.register(game);
}
