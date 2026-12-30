import { menuRows } from "@src/shared/buttons";
import { sendCard, sendText } from "@src/infrastructure/platform/card";
import { requestConfirmation } from "@src/services/confirmation";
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
  const levelNumber = parseSokobanLevelNumber(event);
  const current = gamePools.getGame<SokobanGameState>(event, SOKOBAN_GAME);

  if (current?.status === "playing") {
    if (/\d/.test(event.MessageText) && levelNumber !== current.levelIndex + 1) {
      if (levelNumber < 1 || levelNumber > sokobanLevelCount)
        return sendText(event, "关卡不存在。", menuRows("sokoban"));
      return requestConfirmation(event, "sokoban", levelNumber);
    }
    bindSingleGameSession(event.guid, SOKOBAN_GAME, event);
    gameSession.activate(event, SOKOBAN_GAME);
    await sendCard(event, await renderSokobanMessage(current));
    return;
  }

  return openLevel(event, levelNumber);
};
export async function openLevel(event, levelNumber: number) {
  const levelIndex = levelNumber - 1;
  const game = createSokobanGame(levelIndex);

  if (!game) {
    await sendText(
      event,
      `没有第 ${levelNumber} 关，目前共有 ${sokobanLevelCount} 关。`,
      menuRows("sokoban"),
    );
    return;
  }

  gamePools.saveGame(event, SOKOBAN_GAME, game);
  bindSingleGameSession(event.guid, SOKOBAN_GAME, event);
  gameSession.activate(event, SOKOBAN_GAME);
  await sendCard(event, await renderSokobanMessage(game));
}
