import { sendCard } from "@src/infrastructure/platform/card";
import { Text, useMessage } from "alemonjs";
import { gamePools } from "@src/services/game-pools";
import { gameSession } from "@src/services/game-session";
import {
  createSokobanGame,
  SOKOBAN_GAME,
  sokobanLevelCount,
  type SokobanGameState,
} from "@src/features/sokoban/domain/game";
import { bindSingleGameSession } from "@src/services/tool-session";
import { parseSokobanLevelNumber, renderSokobanMessage } from "@src/features/sokoban/handlers/shared";

export default async (event) => {
  const [message] = useMessage(event);
  const current = gamePools.getGame<SokobanGameState>(event, SOKOBAN_GAME);

  if (current?.status === "playing") {
    bindSingleGameSession(event.guid, SOKOBAN_GAME, event);
    gameSession.activate(event, SOKOBAN_GAME);
    await sendCard(event, await renderSokobanMessage(current, "当前已有推箱子游戏进行中"));
    return;
  }

  const levelNumber = parseSokobanLevelNumber(event);
  const levelIndex = levelNumber - 1;
  const game = createSokobanGame(levelIndex);

  if (!game) {
    await message.send(format(Text(`没有第 ${levelNumber} 关，目前共有 ${sokobanLevelCount} 关。`)));
    return;
  }

  gamePools.saveGame(event, SOKOBAN_GAME, game);
  bindSingleGameSession(event.guid, SOKOBAN_GAME, event);
  gameSession.activate(event, SOKOBAN_GAME);
  await sendCard(event, await renderSokobanMessage(game, `推箱子开始：第 ${levelNumber} 关`));
};
