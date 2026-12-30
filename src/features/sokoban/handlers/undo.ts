import { menuRows, playRows } from "@src/shared/buttons";
import { sendCard, sendText } from "@src/infrastructure/platform/card";

import { gamePools } from "@src/services/game-pools";
import { gameSession } from "@src/services/game-session";
import { SOKOBAN_GAME, undoSokoban, type SokobanGameState } from "@src/features/sokoban/domain/game";
import { renderSokobanMessage } from "@src/features/sokoban/handlers/shared";

export default async (event, next) => {
  const game = gamePools.getGame<SokobanGameState>(event, SOKOBAN_GAME);

  if (!game) {
    if (/推箱子撤回/.test(event.MessageText)) return sendText(event, "请先开始推箱子。", menuRows("sokoban"));
    if (typeof next === "function") {
      await next();
    }
    return;
  }

  if (!undoSokoban(game)) {
    gameSession.activate(event, SOKOBAN_GAME);
    await sendText(event, "已经是初始状态，不能继续撤回。", playRows("sokoban", "playing"));
    return;
  }

  gamePools.saveGame(event, SOKOBAN_GAME, game);
  gameSession.activate(event, SOKOBAN_GAME);
  await sendCard(event, await renderSokobanMessage(game));
};
