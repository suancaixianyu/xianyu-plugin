import { sendText } from "../../../infrastructure/platform/card.js";
import { menuRows } from "../../../shared/buttons.js";
import { rememberRound } from "../../../services/round-history.js";
import { MINESWEEPER_GAME, openMinesweeperCells } from "../domain/game.js";
import { gamePools } from "../../../services/game-pools.js";
import { gameSession } from "../../../services/game-session.js";
import { timeDiff } from "../../../shared/time.js";
import { sendMineBoard } from "./shared.js";
import { bindMinesweeperSession } from "../services/session.js";
import { Text, useMessage } from "alemonjs";

// src/features/minesweeper/handlers/open.ts
const findInput = (event) => {
	return ((event.__route?.parsedArgs?.join(" ") ?? "") || event.MessageText || "").match(/[a-zA-Z][0-9]+/g);
};
var open_default = async (event) => {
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
	openMinesweeperCells(game, input);
	game.time = timeDiff(game.startTime, Date.now());
	if (game.state !== "playing") {
		rememberRound(event, MINESWEEPER_GAME, game);
		gameSession.deactivate(event, MINESWEEPER_GAME);
	} else gameSession.activate(event, MINESWEEPER_GAME);
	bindMinesweeperSession(event.guid, event);
	await sendMineBoard(event, game);
};

export { open_default as default };