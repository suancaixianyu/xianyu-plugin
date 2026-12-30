import { Text, useMessage } from "alemonjs";
import { gamePools } from "@src/services/game-pools";
import { gameSession } from "@src/services/game-session";
import { POINTS24_GAME } from "@src/features/points24/domain/game";
import { unbindSingleGameSession } from "@src/services/tool-session";

export default async (event) => {
  const [message] = useMessage(event);
  const game = gamePools.getGame(event, POINTS24_GAME);

  if (!game) {
    await message.send(format(Text("当前没有进行中的24点游戏。")));
    return;
  }

  gamePools.removeGame(event, POINTS24_GAME);
  unbindSingleGameSession(event.guid, POINTS24_GAME);
  gameSession.deactivate(event, POINTS24_GAME);
  await message.send(format(Text("24点游戏已结束。")));
};
