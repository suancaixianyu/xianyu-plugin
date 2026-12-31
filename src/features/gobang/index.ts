import type { GameCommandController, GameDefinition, ScopedEvent } from "@src/shared/types";
import { GOBANG_GAME, movePattern } from "./domain/game";

export const gobangCommandController: GameCommandController = {
  game: GOBANG_GAME,
  rewriteCommand(event: ScopedEvent) {
    const text = String(event.MessageText ?? "").trim().replace(/^(?:\/\s*)/, "");

    if (movePattern.test(text)) {
      return text.startsWith("五子棋") ? text : `五子棋${text}`;
    }

    return null;
  },
};

export const gobangGameDefinition: GameDefinition = {
  game: GOBANG_GAME,
  controller: gobangCommandController,
  compactRoutes: [
    {
      pattern: /^\/(?:开始)?五子棋$/,
      importer: () => import("@src/features/gobang/handlers/start"),
    },
    {
      pattern: /^\/(?:发起|加入)五子棋$/,
      importer: () => import("@src/features/gobang/handlers/join"),
    },
    {
      pattern: new RegExp("^/" + movePattern.source.slice(1), movePattern.flags),
      importer: () => import("@src/features/gobang/handlers/move"),
    },
  ],
  routes: [
    {
      aliases: ["五子棋", "开始五子棋"],
      importer: () => import("@src/features/gobang/handlers/start"),
    },
    {
      aliases: ["发起五子棋", "加入五子棋"],
      importer: () => import("@src/features/gobang/handlers/join"),
    },
    {
      aliases: ["结束五子棋", "退出五子棋"],
      importer: () => import("@src/features/gobang/handlers/exit"),
    },
    {
      aliases: ["五子棋帮助"],
      importer: () => import("@src/features/gobang/handlers/help"),
    },
    {
      aliases: ["五子棋落子"],
      importer: () => import("@src/features/gobang/handlers/move"),
    },
  ],
};
