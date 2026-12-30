import { gameHelp } from "../../../response/help/game.js";
import ChineseChessHelp from "../presentation/help.js";

// src/features/chinese-chess/handlers/help.ts
var help_default = gameHelp("chinese-chess", ChineseChessHelp);

export { help_default as default };