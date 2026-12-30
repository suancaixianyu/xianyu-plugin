import { gameHelp } from "../../../response/help/game.js";
import AnimalChessHelp from "../presentation/help.js";

// src/features/animal-chess/handlers/help.ts
var help_default = gameHelp("animal-chess", AnimalChessHelp);

export { help_default as default };