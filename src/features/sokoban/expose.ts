import { advance } from "./services/game";
import { gamePools } from "@src/services/game-pools";
import { gameSession } from "@src/services/game-session";
import {
  createSokobanGame, getCurrentSokobanMap, SOKOBAN_GAME,
  sokobanLevelCount, undoSokoban, type SokobanGameState,
} from "@src/features/sokoban/domain/game";
import { identity, singleSession, bindSingleGameSession, unbindSingleGameSession, type ToolInput } from "@src/services/tool-session";
const snapshotSokoban = (guid: string, game: SokobanGameState) => ({
  game: SOKOBAN_GAME, guid, status: game.status, level: game.levelIndex + 1,
  levelCount: sokobanLevelCount, moveCount: game.moveCount,
  coordinateSystem: { origin: "左上角", boardIndex: "board[row][col]" },
  legend: { 0: "空", 1: "墙", 2: "目标", 3: "箱子", 4: "玩家", 5: "目标上的箱子", 6: "目标上的玩家" },
  board: getCurrentSokobanMap(game).map((row) => [...row]),
});

export const sokobanSnapshot = (input: ToolInput) => {
  const scope = singleSession(input, SOKOBAN_GAME);
  if ("error" in scope) return null;
  const game = gamePools.getGame<SokobanGameState>(scope.event, SOKOBAN_GAME);
  return game ? snapshotSokoban(scope.guid, game) : null;
};

export const sokobanStart = (input: ToolInput & { level?: number }) => {
  const scope = identity(input);
  if ("error" in scope) return { ok: false, error: scope.error };
  const current = gamePools.getGame<SokobanGameState>(scope.event, SOKOBAN_GAME);
  if (current?.status === "playing") {
    bindSingleGameSession(scope.guid, SOKOBAN_GAME, scope.event);
    return { ok: true, started: false, snapshot: snapshotSokoban(scope.guid, current) };
  }
  const level = input.level ?? 1;
  if (!Number.isInteger(level) || level < 1 || level > sokobanLevelCount) {
    return { ok: false, error: `关卡必须为 1-${sokobanLevelCount} 的整数` };
  }
  const game = createSokobanGame(level - 1)!;
  gamePools.saveGame(scope.event, SOKOBAN_GAME, game);
  gameSession.activate(scope.event, SOKOBAN_GAME);
  bindSingleGameSession(scope.guid, SOKOBAN_GAME, scope.event);
  return { ok: true, started: true, snapshot: snapshotSokoban(scope.guid, game) };
};

export const sokobanAction = (input: ToolInput & { operation?: "move" | "undo"; directions?: string }) => {
  const scope = singleSession(input, SOKOBAN_GAME);
  if ("error" in scope) return { ok: false, error: scope.error };
  const game = gamePools.getGame<SokobanGameState>(scope.event, SOKOBAN_GAME);
  if (!game) return { ok: false, error: "当前没有进行中的推箱子游戏" };
  if (input.operation === "undo") {
    if (!undoSokoban(game)) return { ok: false, error: "当前没有可撤回的移动", snapshot: snapshotSokoban(scope.guid, game) };
  } else if (input.operation === "move") {
    const directions = String(input.directions ?? "").trim();
    if (!/^[wasd]+$/i.test(directions) || directions.length > 100) {
      return { ok: false, error: "directions 必须为不超过100个 wasd 字符" };
    }
    const result = advance(game, directions);
    if (!result.moved) return { ok: false, error: "这一步没有移动成功", snapshot: snapshotSokoban(scope.guid, game) };
    if (result.won) {
      const next = result.nextGame;
      if (next) {
        gamePools.saveGame(scope.event, SOKOBAN_GAME, next);
        gameSession.activate(scope.event, SOKOBAN_GAME);
        return { ok: true, completedLevel: game.levelIndex + 1, snapshot: snapshotSokoban(scope.guid, next) };
      }
    }
  } else return { ok: false, error: "operation 必须为 move 或 undo" };
  gamePools.saveGame(scope.event, SOKOBAN_GAME, game);
  if (game.status === "win") gameSession.deactivate(scope.event, SOKOBAN_GAME);
  else gameSession.activate(scope.event, SOKOBAN_GAME);
  return { ok: true, snapshot: snapshotSokoban(scope.guid, game) };
};

export const sokobanExit = (input: ToolInput) => {
  const scope = singleSession(input, SOKOBAN_GAME);
  if ("error" in scope) return { ok: false, error: scope.error };
  const ended = Boolean(gamePools.getGame(scope.event, SOKOBAN_GAME));
  gamePools.removeGame(scope.event, SOKOBAN_GAME);
  gameSession.deactivate(scope.event, SOKOBAN_GAME);
  unbindSingleGameSession(scope.event, SOKOBAN_GAME);
  return { ok: true, ended };
};
