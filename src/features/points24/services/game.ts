import { gamePools } from "@src/services/game-pools";
import { gameSession } from "@src/services/game-session";
import { bindSingleGameSession, unbindSingleGameSession } from "@src/services/tool-session";
import type { ScopedEvent } from "@src/shared/types";
import { createPoints24Game, POINTS24_GAME, type Points24GameState } from "../domain/game";

export function startRound(event: ScopedEvent) {
  const current = gamePools.getGame<Points24GameState>(event, POINTS24_GAME);
  const started = current?.status !== "playing";
  const game = started ? createPoints24Game() : current;
  if (started) {
    gamePools.saveGame(event, POINTS24_GAME, game);
    gameSession.activate(event, POINTS24_GAME);
  }
  bindSingleGameSession(event.guid, POINTS24_GAME, event);
  return { started, game };
}

export function endRound(event: ScopedEvent) {
  gamePools.removeGame(event, POINTS24_GAME);
  gameSession.deactivate(event, POINTS24_GAME);
  unbindSingleGameSession(event, POINTS24_GAME);
}
