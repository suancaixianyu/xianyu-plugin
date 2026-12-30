import { Text, useMessage } from "alemonjs";
import { gamePools } from "@src/services/game-pools";
import { gameSession } from "@src/services/game-session";
import { SOKOBAN_GAME, type SokobanGameState } from "@src/features/sokoban/domain/game";
import { unbindSingleGameSession } from "@src/services/tool-session";

export default async (event) => {
  const [message] = useMessage(event);
  const game = gamePools.getGame<SokobanGameState>(event, SOKOBAN_GAME);

  if (game) {
    gamePools.removeGame(event, SOKOBAN_GAME);
    unbindSingleGameSession(event.guid, SOKOBAN_GAME);
    gameSession.deactivate(event, SOKOBAN_GAME);
    await message.send(format(Text("推箱子游戏已结束")));
    return;
  }

  await message.send(format(Text("没有正在进行的推箱子游戏")));
};
