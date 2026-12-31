import { gamePools } from "@src/services/game-pools";
import type { GameCommandController, GameType, ScopedEvent } from "@src/shared/types";

const controllers = new Map<GameType, GameCommandController>();

export const gameSession = {
  registerController(controller: GameCommandController) {
    controllers.set(controller.game, controller);
  },
  activate(event: ScopedEvent, game: GameType) {
    gamePools.setSessionMeta(event, { activeGame: game });
  },
  deactivate(event: ScopedEvent, game?: GameType) {
    const meta = gamePools.getSessionMeta(event);

    if (!meta?.activeGame) {
      return;
    }

    if (game && meta.activeGame !== game) {
      return;
    }

    gamePools.clearSessionMeta(event);
  },
  getActiveGame(event: ScopedEvent) {
    return gamePools.getSessionMeta(event)?.activeGame;
  },
  rewriteActiveCommand(event: ScopedEvent) {
    const text = String(event.MessageText ?? "").trim();
    // 仅在已有对局内接受坐标、棋谱、方向键和待确认应答。
    if (!text.startsWith("/") && !/^(?:[wasd]+|\d+\s+\d+|[a-j]\s*\d\s*[a-j]\s*\d|(?:前|后)?\s*[車车馬马象相士仕将帅炮兵卒]\s*[一二三四五六七八九十壹贰叁肆伍陆柒捌玖拾\d]\s*[进退平]\s*[一二三四五六七八九十壹贰叁肆伍陆柒捌玖拾\d]|同意|拒绝)$/i.test(text)) return null;
    const activeGame = gamePools.getSessionMeta(event)?.activeGame;
    if (!activeGame) {
      return null;
    }

    const controller = controllers.get(activeGame);
    if (!controller) {
      return null;
    }

    return controller.rewriteCommand(event);
  },
};
