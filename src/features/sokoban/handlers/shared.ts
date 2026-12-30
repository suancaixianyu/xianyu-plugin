import { playRows } from "@src/shared/buttons";
import { renderBoard } from "@src/infrastructure/render/board";
import type { SokobanGameState } from "@src/features/sokoban/domain/game";
import SokobanMapView from "@src/features/sokoban/presentation/map";

export const renderSokobanMessage = async (game: SokobanGameState, title?: string) => {
  return renderBoard(
    SokobanMapView,
    { game },
    playRows("sokoban", game.status === "win" ? "finished" : "playing"),
    title,
  );
};

export const parseSokobanLevelNumber = (event: {
  __route?: { parsedArgs?: string[] };
  MessageText?: string;
}) => {
  const routeArgs = event.__route?.parsedArgs?.join(" ") ?? "";
  const source = `${event.MessageText ?? ""} ${routeArgs}`;
  const match = source.match(/\d+/);
  return match ? Number(match[0]) : 1;
};

export const parseSokobanDirections = (event: {
  __route?: { parsedArgs?: string[] };
  MessageText?: string;
}) => {
  const routeArgs = event.__route?.parsedArgs?.join(" ") ?? "";
  const source = routeArgs || event.MessageText || "";
  const match = source.match(/[wasd]+/i);
  return match?.[0] ?? "";
};
