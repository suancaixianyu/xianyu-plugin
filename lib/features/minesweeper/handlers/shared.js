import { sendCard } from "../../../infrastructure/platform/card.js";
import { renderBoard } from "../../../infrastructure/render/board.js";
import { playRows } from "../../../shared/buttons.js";
import MinesweeperMap from "../presentation/map.js";

// src/features/minesweeper/handlers/shared.ts
async function sendMineBoard(event, game) {
	const rows = playRows("minesweeper", game.state === "playing" ? "playing" : "finished");
	const caption = game.state === "win" ? "排雷成功！" : game.state === "lose" ? "踩到地雷，游戏结束。" : void 0;
	await sendCard(event, await renderBoard(MinesweeperMap, { game }, rows, caption));
}

export { sendMineBoard };