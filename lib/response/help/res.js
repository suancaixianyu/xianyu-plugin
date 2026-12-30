import { sendCard } from "../../infrastructure/platform/card.js";
import { renderBoard } from "../../infrastructure/render/board.js";
import { hallRows } from "../../shared/buttons.js";
import { gameIds, games } from "../../shared/games.js";
import Help from "../../shared/components/help.js";

// src/response/help/res.ts
var res_default = async (event) => {
	const fallback = [
		"咸鱼游戏厅",
		...gameIds.map((id) => games[id].name + "　/" + games[id].start),
		"发送「/游戏名帮助」查看玩法"
	].join("\n");
	await sendCard(event, await renderBoard(Help, {}, hallRows, void 0, fallback));
};

export { res_default as default };