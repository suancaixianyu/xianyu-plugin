import { gameHelp } from "../../../response/help/game.js";
import MinesweeperHelp from "../presentation/help.js";

// src/features/minesweeper/handlers/help.ts
var help_default = gameHelp("minesweeper", MinesweeperHelp);

export { help_default as default };