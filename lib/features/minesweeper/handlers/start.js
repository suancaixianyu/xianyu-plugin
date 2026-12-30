import { MINESWEEPER_GAME, createMinesweeperGame } from "../domain/game.js";
import { gamePools } from "../../../services/game-pools.js";
import { gameSession } from "../../../services/game-session.js";
import { timeDiff } from "../../../shared/time.js";
import { sendMineBoard } from "./shared.js";
import { bindMinesweeperSession } from "../services/session.js";

// src/features/minesweeper/handlers/start.ts
const getDifficulty = (event) => {
	const routeArgs = event.__route?.parsedArgs?.join(" ") ?? "";
	return `${event.MessageText ?? ""} ${routeArgs}`.match(/(简单|中等|困难)/)?.[0] || "简单";
};
var start_default = async (event) => startMine(event, getDifficulty(event));
async function startMine(event, level = "简单") {
	const game = gamePools.getGame(event, MINESWEEPER_GAME);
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
	const newgame = createMinesweeperGame(level);
	gamePools.saveGame(event, MINESWEEPER_GAME, newgame);
	gameSession.activate(event, MINESWEEPER_GAME);
	bindMinesweeperSession(event.guid, event);
	await sendMineBoard(event, newgame);
}

export { start_default as default, startMine };