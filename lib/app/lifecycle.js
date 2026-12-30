import { clearConfirmations } from "../services/confirmation.js";
import { clearRoundHistory } from "../services/round-history.js";
import { boardRooms } from "../services/game-room.js";
import { gamePools } from "../services/game-pools.js";
import { clearToolSessions } from "../services/tool-session.js";
import { clearPendingTurns } from "../features/gobang/services/agent.js";
import { clearMinesweeperScopes } from "../features/minesweeper/services/session.js";
import { logger } from "alemonjs";

// src/app/lifecycle.ts
const lifecycle = {
	onCreated() {
		logger.info("咸鱼插件启动");
	},
	onDispose() {
		clearPendingTurns();
		clearConfirmations();
		clearRoundHistory();
		clearMinesweeperScopes();
		clearToolSessions();
		boardRooms.clear();
		gamePools.clear();
	}
};

export { lifecycle };