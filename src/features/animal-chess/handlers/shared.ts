import { playRows } from "@src/shared/buttons";
import { renderBoard } from "@src/infrastructure/render/board";
import type { AnimalChessRoom, AnimalChessTeam } from "@src/features/animal-chess/domain/game";
import AnimalChessMap from "@src/features/animal-chess/presentation/map";

export { getEventUserId, getEventNickname } from "@src/infrastructure/platform/player";

export const parseRequestedTeam = (event): AnimalChessTeam | null => {
  const text = String(event.MessageText ?? "").trim();
  const match = text.match(/[红蓝]/);
  return (match?.[0] as AnimalChessTeam | undefined) ?? null;
};

export const renderAnimalChessMessage = async (room: AnimalChessRoom, title?: string) => {
  return renderBoard(AnimalChessMap, { room }, playRows("animal-chess", room.status), title);
};
