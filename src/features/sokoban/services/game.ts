import { createSokobanGame, moveSokoban, type SokobanGameState } from "../domain/game";

export function advance(game: SokobanGameState, directions: string) {
  const result = moveSokoban(game, directions);
  const nextGame = result.moved && result.won ? createSokobanGame(game.levelIndex + 1) : null;
  return { ...result, nextGame };
}
