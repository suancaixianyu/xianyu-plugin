import { gameHelp } from "../../../response/help/game.js";
import GobangHelp from "../presentation/help.js";

// src/features/gobang/handlers/help.ts
var help_default = gameHelp("gobang", GobangHelp);

export { help_default as default };