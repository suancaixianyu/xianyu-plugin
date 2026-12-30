import { clearConfirmations } from "@src/services/confirmation";
import { clearRoundHistory } from "@src/services/round-history";
import { logger } from "alemonjs";
import { boardRooms } from "@src/services/game-room";
import { gamePools } from "@src/services/game-pools";
import { clearToolSessions } from "@src/services/tool-session";
import { clearPendingTurns } from "@src/features/gobang/services/agent";
import { clearMinesweeperScopes } from "@src/features/minesweeper/services/session";

export const lifecycle = {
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
  },
};
