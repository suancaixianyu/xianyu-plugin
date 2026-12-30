import { sendCard } from "@src/infrastructure/platform/card";
import { renderBoard } from "@src/infrastructure/render/board";
import { playRows } from "@src/shared/buttons";
import Hand from "../presentation/hand";
import { gameSession } from "@src/services/game-session";
import { POINTS24_GAME } from "../domain/game";
import { startRound } from "../services/game";

export default async (event) => {
  const { started, game } = startRound(event);
  if (!started) gameSession.activate(event, POINTS24_GAME);
  const caption = started
    ? `24点游戏开始！你抽取的牌是：\n${game.title}\n请使用“/24点解 表达式”作答，开始后也可以直接发送“/解 表达式”。`
    : `当前已有24点游戏进行中，抽取的牌是：${game.title}`;
  await sendCard(
    event,
    await renderBoard(Hand, { game }, playRows("points24", "playing"), undefined, caption),
  );
};
