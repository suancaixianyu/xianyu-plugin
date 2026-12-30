import { sendText } from "../../../infrastructure/platform/card.js";
import { menuRows } from "../../../shared/buttons.js";
import { MINESWEEPER_GAME, markMinesweeperCells } from "../domain/game.js";
import { gamePools } from "../../../services/game-pools.js";
import { gameSession } from "../../../services/game-session.js";
import { timeDiff } from "../../../shared/time.js";
import { sendMineBoard } from "./shared.js";
import { bindMinesweeperSession } from "../services/session.js";
import { Text, useMessage } from "alemonjs";

// src/features/minesweeper/handlers/mark.ts
const findInput = (event) => {
	return ((event.__route?.parsedArgs?.join(" ") ?? "") || event.MessageText || "").match(/[a-zA-Z][0-9]+/g);
};
const isCancelMark = (event) => {
	return Boolean(event.__route?.key?.includes("取消标记") || event.MessageText?.includes("取消"));
};
var mark_default = async (event) => {
	const [message] = useMessage(event);
	const game = gamePools.getGame(event, MINESWEEPER_GAME);
	if (!game) {
		await sendText(event, "请先开始游戏：/扫雷", menuRows("minesweeper"));
		return;
	}
	if (game.state != "playing") return;
	const input = findInput(event);
	if (!input) {
		await message.send(format(Text("输入错误，请查看 /扫雷帮助")));
		return;
	}
	markMinesweeperCells(game, input, !isCancelMark(event));
	game.time = timeDiff(game.startTime, Date.now());
	gameSession.activate(event, MINESWEEPER_GAME);
	bindMinesweeperSession(event.guid, event);
	await sendMineBoard(event, game);
};

export { mark_default as default };