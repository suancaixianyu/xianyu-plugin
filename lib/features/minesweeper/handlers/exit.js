import { MINESWEEPER_GAME } from "../domain/game.js";
import { gamePools } from "../../../services/game-pools.js";
import { gameSession } from "../../../services/game-session.js";
import { unbindMinesweeperSession } from "../services/session.js";
import { Text, useMessage } from "alemonjs";

// src/features/minesweeper/handlers/exit.ts
var exit_default = async (event) => {
	const [message] = useMessage(event);
	if (gamePools.getGame(event, "minesweeper")) {
		gamePools.removeGame(event, MINESWEEPER_GAME);
		gameSession.deactivate(event, MINESWEEPER_GAME);
		unbindMinesweeperSession(event.guid, event);
		await message.send(format(Text("已结束游戏")));
		return;
	}
	await message.send(format(Text("没有正在进行的游戏")));
};

export { exit_default as default };