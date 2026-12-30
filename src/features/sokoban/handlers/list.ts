import { sendCard, type Button, type Rows } from "@src/infrastructure/platform/card";
import { renderBoard } from "@src/infrastructure/render/board";
import { home } from "@src/shared/buttons";
import { gamePools } from "@src/services/game-pools";
import { sokobanLevelCount, type SokobanGameState } from "../domain/game";
import Levels from "../presentation/levels";

export default async (event) => {
  const total = Math.ceil(sokobanLevelCount / 6);
  const page = Math.min(total, Math.max(1, Number(String(event.MessageText).match(/\d+/)?.[0]) || 1));
  const start = (page - 1) * 6;
  const numbers = Array.from({ length: Math.min(6, sokobanLevelCount - start) }, (_, i) => start + i + 1);
  const options = numbers.map((n): Button => [`第${n}关`, `/推箱子${n}`]);
  const rows: Rows = [options.slice(0, 3), options.slice(3)].filter((row) => row.length);
  const nav: Button[] = [];
  if (page > 1) nav.push(["上一页", `/推箱子关卡列表 ${page - 1}`]);
  if (page < total) nav.push(["下一页", `/推箱子关卡列表 ${page + 1}`]);
  rows.push([...nav, home]);
  const game = gamePools.getGame<SokobanGameState>(event, "sokoban");
  const current = game?.status === "playing" ? game.levelIndex + 1 : undefined;
  await sendCard(event, await renderBoard(Levels, { page, total, numbers, current }, rows));
};
