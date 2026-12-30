import { playRows } from "@src/shared/buttons";
import { renderBoard } from "@src/infrastructure/render/board";
import type { GobangRoom } from "@src/features/gobang/domain/game";
import GobangMap from "@src/features/gobang/presentation/map";

export { getEventUserId, getEventNickname } from "@src/infrastructure/platform/player";

export const renderGobangMessage = async (room: GobangRoom, title?: string, fallback?: string) => {
  return renderBoard(GobangMap, { room }, playRows("gobang", room.status), title, fallback);
};
