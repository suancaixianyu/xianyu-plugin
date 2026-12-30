import { rememberRound } from "@src/services/round-history";
import { sendText } from "@src/infrastructure/platform/card";
import { replayRows } from "@src/shared/buttons";
import { endRound } from "../services/game";
import { Text, useMessage } from "alemonjs";
import { gamePools } from "@src/services/game-pools";
import { POINTS24_GAME } from "@src/features/points24/domain/game";

export default async (event) => {
  const [message] = useMessage(event);
  const game = gamePools.getGame(event, POINTS24_GAME);

  if (!game) {
    await message.send(format(Text("当前没有进行中的24点游戏。")));
    return;
  }

  rememberRound(event, POINTS24_GAME, game);
  endRound(event);
  await sendText(event, "24点游戏已结束。", replayRows(POINTS24_GAME));
};
