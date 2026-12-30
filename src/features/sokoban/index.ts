import type { GameCommandController, GameDefinition, ScopedEvent } from "@src/shared/types";
import { SOKOBAN_GAME } from "./domain/game";

const activeMovePattern = /^(?:移动\s*)?([wasd]+)$/i;

export const sokobanCommandController: GameCommandController = {
  game: SOKOBAN_GAME,
  rewriteCommand(event: ScopedEvent) {
    const text = String(event.MessageText ?? "").trim().replace(/^(?:[!！/#＃]\s*)/, "");

    if (/^撤回$/i.test(text)) {
      return "推箱子撤回";
    }

    const moveMatch = text.match(activeMovePattern);
    if (!moveMatch) {
      return null;
    }

    return `推箱子移动 ${moveMatch[1]}`;
  },
};

export const sokobanGameDefinition: GameDefinition = {
  game: SOKOBAN_GAME,
  controller: sokobanCommandController,
  compactRoutes: [
    {
      pattern: /^(?:[!！/#＃]\s*)?推箱子\s*\d*$/i,
      importer: () => import("@src/features/sokoban/handlers/start"),
    },
    {
      pattern: /^(?:[!！/#＃]\s*)?(?:推箱子)?移动\s*[wasd]+$/i,
      importer: () => import("@src/features/sokoban/handlers/move"),
    },
    {
      pattern: /^(?:[!！/#＃]\s*)?(?:推箱子)?撤回$/i,
      importer: () => import("@src/features/sokoban/handlers/undo"),
    },
  ],
  routes: [
    {
      aliases: ["开始推箱子"],
      importer: () => import("@src/features/sokoban/handlers/start"),
    },
    {
      aliases: ["结束推箱子", "退出推箱子", "关闭推箱子"],
      importer: () => import("@src/features/sokoban/handlers/exit"),
    },
    {
      aliases: ["推箱子帮助", "咸鱼推箱子帮助"],
      importer: () => import("@src/features/sokoban/handlers/help"),
    },
    {
      aliases: ["推箱子关卡列表"],
      importer: () => import("@src/features/sokoban/handlers/list"),
    },
    {
      aliases: ["推箱子关卡工具"],
      importer: () => import("@src/features/sokoban/handlers/tool"),
    },
  ],
};
