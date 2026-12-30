import { type Game } from "@src/shared/types";
import { MINESWEEPER_GAME, createMinesweeperGame } from "@src/features/minesweeper/domain/game";
import { gamePools } from "@src/services/game-pools";
import { gameSession } from "@src/services/game-session";
import { timeDiff } from "@src/shared/time";
import { sendMineBoard } from "./shared";
import { bindMinesweeperSession } from "@src/features/minesweeper/services/session";

const getDifficulty = (event: { __route?: { parsedArgs?: string[] }; MessageText?: string }) => {
  const routeArgs = event.__route?.parsedArgs?.join(" ") ?? "";
  const source = `${event.MessageText ?? ""} ${routeArgs}`;
  return source.match(/(简单|中等|困难)/)?.[0] || "简单";
};

export default async (event) => startMine(event, getDifficulty(event));
export async function startMine(event, level: string = "简单") {
  // 获取游戏，如果游戏的状态不是playing，那么就是结束了，可以开始新的游戏
  const game = gamePools.getGame<Game>(event, MINESWEEPER_GAME);
  if (game && game.state != "playing") {
    gamePools.removeGame(event, MINESWEEPER_GAME);
    gameSession.deactivate(event, MINESWEEPER_GAME);
  } else if (game && game.state == "playing") {
    bindMinesweeperSession(event.guid, event);
    game.time = timeDiff(game.startTime, Date.now());
    gameSession.activate(event, MINESWEEPER_GAME);
    await sendMineBoard(event, game);
    return;
  }

  const newgame = createMinesweeperGame(level as "简单" | "中等" | "困难");
  gamePools.saveGame(event, MINESWEEPER_GAME, newgame);
  gameSession.activate(event, MINESWEEPER_GAME);
  // 作用域绑定放在开局之后：此时 gamePools 已经写入该会话的对局。
  bindMinesweeperSession(event.guid, event);
  await sendMineBoard(event, newgame);
}
