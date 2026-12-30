import { gameSession } from "@src/services/game-session";
import type { GameCompactRouteDefinition, GameDefinition, GameRouteDefinition, GameType } from "@src/shared/types";

const games = new Map<GameType, GameDefinition>();

export const gameRegistry = {
  register(definition: GameDefinition) {
    if (games.has(definition.game)) throw new Error(`重复注册游戏 ${definition.game}`);
    games.set(definition.game, definition);

    if (definition.controller) {
      gameSession.registerController(definition.controller);
    }
  },
  list() {
    return [...games.values()];
  },
  get(game: GameType) {
    return games.get(game);
  },
  getRoutes() {
    return this.list().flatMap((definition): GameRouteDefinition[] => definition.routes);
  },
  getCompactRoutes() {
    return this.list().flatMap(
      (definition): GameCompactRouteDefinition[] => definition.compactRoutes ?? []
    );
  },
};
