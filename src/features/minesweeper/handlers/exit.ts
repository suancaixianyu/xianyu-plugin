import { Text, useMessage } from "alemonjs";
import { type Game } from "@src/shared/types";
import { MINESWEEPER_GAME } from "@src/features/minesweeper/domain/game";
import { gamePools } from "@src/services/game-pools";
import { gameSession } from "@src/services/game-session";
import { unbindMinesweeperSession } from "@src/features/minesweeper/services/session";

export default async (event) => {
  const [message] = useMessage(event);
  const game = gamePools.getGame<Game>(event, MINESWEEPER_GAME);

  if (game) {
    gamePools.removeGame(event, MINESWEEPER_GAME);
    gameSession.deactivate(event, MINESWEEPER_GAME);
    // 同步清理 AI 接管作用域，避免 AI 继续操作已经不存在的对局。
    unbindMinesweeperSession(event.guid, event);
    await message.send(format(Text("已结束游戏")));
    return;
  }

  await message.send(format(Text("没有正在进行的游戏")));
};
