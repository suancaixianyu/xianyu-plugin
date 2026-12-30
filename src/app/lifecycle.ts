import { logger } from "alemonjs";
import { boardRooms } from "@src/services/game-room";
import { gamePools } from "@src/services/game-pools";
import { clearToolSessions } from "@src/services/tool-session";
import { clearPendingTurns } from "@src/features/gobang/expose";
import { clearMinesweeperScopes } from "@src/features/minesweeper/expose";

export const lifecycle = {
  onCreated() {
    logger.info("咸鱼插件启动");
  },
  onDispose() {
    clearPendingTurns();
    clearMinesweeperScopes();
    clearToolSessions();
    boardRooms.clear();
    gamePools.clear();
  },
};
