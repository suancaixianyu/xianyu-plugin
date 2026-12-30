import { rememberRound } from "@src/services/round-history";
import { menuRows, playRows } from "@src/shared/buttons";
import { sendCard, sendText } from "@src/infrastructure/platform/card";
import { advance } from "../services/game";
import { Text, useMessage } from "alemonjs";
import { gamePools } from "@src/services/game-pools";
import { gameSession } from "@src/services/game-session";
import { SOKOBAN_GAME, sokobanLevelCount, type SokobanGameState } from "@src/features/sokoban/domain/game";
import { parseSokobanDirections, renderSokobanMessage } from "@src/features/sokoban/handlers/shared";

export default async (event) => {
  const [message] = useMessage(event);
  const game = gamePools.getGame<SokobanGameState>(event, SOKOBAN_GAME);

  if (!game) {
    await sendText(event, "请先开始游戏：/推箱子", menuRows("sokoban"));
    return;
  }

  const directions = parseSokobanDirections(event);
  if (!directions) {
    await message.send(format(Text("请输入移动方向，例如 /推箱子移动 wasd")));
    return;
  }

  const result = advance(game, directions);
  if (!result.moved) {
    gameSession.activate(event, SOKOBAN_GAME);
    await sendText(event, "这一步没有移动成功", playRows("sokoban", "playing"));
    return;
  }

  if (result.won) {
    const nextLevelIndex = game.levelIndex + 1;
    const { nextGame } = result;

    if (nextGame) {
      gamePools.saveGame(event, SOKOBAN_GAME, nextGame);
      gameSession.activate(event, SOKOBAN_GAME);
      await sendCard(
        event,
        await renderSokobanMessage(
          nextGame,
          `恭喜通过第 ${game.levelIndex + 1} 关，自动进入第 ${nextLevelIndex + 1} 关`,
        ),
      );
      return;
    }

    gamePools.saveGame(event, SOKOBAN_GAME, game);
    rememberRound(event, SOKOBAN_GAME, game);
    gameSession.deactivate(event, SOKOBAN_GAME);
    await sendCard(
      event,
      await renderSokobanMessage(game, `恭喜你通关了，已完成全部 ${sokobanLevelCount} 关！`),
    );
    return;
  }

  gamePools.saveGame(event, SOKOBAN_GAME, game);
  gameSession.activate(event, SOKOBAN_GAME);
  await sendCard(event, await renderSokobanMessage(game));
};
