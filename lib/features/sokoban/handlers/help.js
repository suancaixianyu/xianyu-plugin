import { gameHelp } from "../../../response/help/game.js";
import SokobanHelp from "../presentation/help.js";

// src/features/sokoban/handlers/help.ts
var help_default = gameHelp("sokoban", SokobanHelp);

export { help_default as default };