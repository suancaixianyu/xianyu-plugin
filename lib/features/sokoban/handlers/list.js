import { sendCard } from "../../../infrastructure/platform/card.js";
import { renderBoard } from "../../../infrastructure/render/board.js";
import { home } from "../../../shared/buttons.js";
import { gamePools } from "../../../services/game-pools.js";
import { sokobanLevelCount } from "../domain/game.js";
import Levels from "../presentation/levels.js";

// src/features/sokoban/handlers/list.ts
var list_default = async (event) => {
	const total = Math.ceil(sokobanLevelCount / 6);
	const page = Math.min(total, Math.max(1, Number(String(event.MessageText).match(/\d+/)?.[0]) || 1));
	const start = (page - 1) * 6;
	const numbers = Array.from({ length: Math.min(6, sokobanLevelCount - start) }, (_, i) => start + i + 1);
	const options = numbers.map((n) => [`第${n}关`, `/推箱子${n}`]);
	const rows = [options.slice(0, 3), options.slice(3)].filter((row) => row.length);
	const nav = [];
	if (page > 1) nav.push(["上一页", `/推箱子关卡列表 ${page - 1}`]);
	if (page < total) nav.push(["下一页", `/推箱子关卡列表 ${page + 1}`]);
	rows.push([...nav, home]);
	const game = gamePools.getGame(event, "sokoban");
	const current = game?.status === "playing" ? game.levelIndex + 1 : void 0;
	await sendCard(event, await renderBoard(Levels, {
		page,
		total,
		numbers,
		current
	}, rows));
};

export { list_default as default };