import { sendCard } from "@src/infrastructure/platform/card";
import { Text, useMessage } from "alemonjs";
import { gamePools } from "@src/services/game-pools";
import { gameSession } from "@src/services/game-session";
import { SOKOBAN_GAME, undoSokoban, type SokobanGameState } from "@src/features/sokoban/domain/game";
import { renderSokobanMessage } from "@src/features/sokoban/handlers/shared";

export default async (event, next) => {
  const [message] = useMessage(event);
  const game = gamePools.getGame<SokobanGameState>(event, SOKOBAN_GAME);

  if (!game) {
    if (typeof next === "function") {
      await next();
    }
    return;
  }

  if (!undoSokoban(game)) {
    gameSession.activate(event, SOKOBAN_GAME);
    await message.send(format(Text("已经是初始状态，不能继续撤回。")));
    return;
  }

  gamePools.saveGame(event, SOKOBAN_GAME, game);
  gameSession.activate(event, SOKOBAN_GAME);
  await sendCard(event, await renderSokobanMessage(game, "已撤回一步"));
};
