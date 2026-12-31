import type { GameCommandController, GameDefinition, ScopedEvent } from "@src/shared/types";
import { ANIMAL_CHESS_GAME, animalMovePattern } from "./domain/game";

export const animalChessCommandController: GameCommandController = {
  game: ANIMAL_CHESS_GAME,
  rewriteCommand(event: ScopedEvent) {
    const text = String(event.MessageText ?? "").trim().replace(/^(?:\/\s*)/, "");

    if (animalMovePattern.test(text)) {
      return text.startsWith("斗兽棋") || text.startsWith("动物棋") ? text : `斗兽棋${text}`;
    }

    return null;
  },
};

export const animalChessGameDefinition: GameDefinition = {
  game: ANIMAL_CHESS_GAME,
  controller: animalChessCommandController,
  compactRoutes: [
    {
      pattern: /^\/(?:发起|加入)(?:斗兽|动物)棋\s*[红蓝]?$/,
      importer: () => import("@src/features/animal-chess/handlers/join"),
    },
    {
      pattern: new RegExp("^/" + animalMovePattern.source.slice(1), animalMovePattern.flags),
      importer: () => import("@src/features/animal-chess/handlers/move"),
    },
  ],
  routes: [
    {
      aliases: ["发起斗兽棋", "加入斗兽棋", "发起动物棋", "加入动物棋"],
      importer: () => import("@src/features/animal-chess/handlers/join"),
    },
    {
      aliases: ["斗兽棋移动", "动物棋移动"],
      importer: () => import("@src/features/animal-chess/handlers/move"),
    },
    {
      aliases: ["结束斗兽棋", "退出斗兽棋", "结束动物棋"],
      importer: () => import("@src/features/animal-chess/handlers/exit"),
    },
    {
      aliases: ["斗兽棋帮助", "动物棋帮助"],
      importer: () => import("@src/features/animal-chess/handlers/help"),
    },
  ],
};
