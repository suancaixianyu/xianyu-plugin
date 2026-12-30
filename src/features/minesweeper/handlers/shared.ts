import type { Game } from "@src/shared/types";
import { sendCard, type CardEvent } from "@src/infrastructure/platform/card";
import { renderBoard } from "@src/infrastructure/render/board";
import { playRows } from "@src/shared/buttons";
import GameMap from "../presentation/map";

export async function sendMineBoard(event: CardEvent, game: Game) {
  const rows = playRows("minesweeper", game.state === "playing" ? "playing" : "finished");
  const caption =
    game.state === "win" ? "排雷成功！" : game.state === "lose" ? "踩到地雷，游戏结束。" : undefined;
  await sendCard(event, await renderBoard(GameMap, { game }, rows, caption));
}
