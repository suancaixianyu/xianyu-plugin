import { gamePools } from "@src/services/game-pools";
import { gameSession } from "@src/services/game-session";
import { createPoints24Game, evaluatePoints24Answer, POINTS24_GAME, type Points24GameState } from "@src/features/points24/domain/game";
import { identity, singleSession, bindSingleGameSession, unbindSingleGameSession, type ToolInput } from "@src/services/tool-session";
const snapshotPoints24 = (guid: string, game: Points24GameState) => ({
  game: POINTS24_GAME, guid, status: game.status, cards: [...game.cards], title: game.title,
  elapsedSeconds: Math.floor((Date.now() - game.startTime) / 1000),
});

export const points24Snapshot = (input: ToolInput) => {
  const scope = singleSession(input, POINTS24_GAME);
  if ("error" in scope) return null;
  const game = gamePools.getGame<Points24GameState>(scope.event, POINTS24_GAME);
  return game ? snapshotPoints24(scope.guid, game) : null;
};

export const points24Start = (input: ToolInput) => {
  const scope = identity(input);
  if ("error" in scope) return { ok: false, error: scope.error };
  const current = gamePools.getGame<Points24GameState>(scope.event, POINTS24_GAME);
  if (current?.status === "playing") {
    bindSingleGameSession(scope.guid, POINTS24_GAME, scope.event);
    return { ok: true, started: false, snapshot: snapshotPoints24(scope.guid, current) };
  }
  const game = createPoints24Game();
  gamePools.saveGame(scope.event, POINTS24_GAME, game);
  gameSession.activate(scope.event, POINTS24_GAME);
  bindSingleGameSession(scope.guid, POINTS24_GAME, scope.event);
  return { ok: true, started: true, snapshot: snapshotPoints24(scope.guid, game) };
};

export const points24Action = (input: ToolInput & { expression?: string }) => {
  const scope = singleSession(input, POINTS24_GAME);
  if ("error" in scope) return { ok: false, error: scope.error };
  const game = gamePools.getGame<Points24GameState>(scope.event, POINTS24_GAME);
  if (!game) return { ok: false, error: "当前没有进行中的24点游戏" };
  const result = evaluatePoints24Answer(game.cards, String(input.expression ?? ""));
  if (result.ok && result.solved) {
    gamePools.removeGame(scope.event, POINTS24_GAME);
    gameSession.deactivate(scope.event, POINTS24_GAME);
    unbindSingleGameSession(scope.guid, POINTS24_GAME);
  }
  return { ...result, snapshot: result.ok && result.solved ? null : snapshotPoints24(scope.guid, game) };
};

export const points24Exit = (input: ToolInput) => {
  const scope = singleSession(input, POINTS24_GAME);
  if ("error" in scope) return { ok: false, error: scope.error };
  const ended = Boolean(gamePools.getGame(scope.event, POINTS24_GAME));
  gamePools.removeGame(scope.event, POINTS24_GAME);
  gameSession.deactivate(scope.event, POINTS24_GAME);
  unbindSingleGameSession(scope.guid, POINTS24_GAME);
  return { ok: true, ended };
};
