import { playRows } from "@src/shared/buttons";
import { renderBoard } from "@src/infrastructure/render/board";
import type { GobangRoom, GobangTeam } from "@src/features/gobang/domain/game";
import GobangMap from "@src/features/gobang/presentation/map";

export { getEventUserId, getEventNickname } from "@src/infrastructure/platform/player";

export const renderGobangMessage = async (room: GobangRoom, title?: string) => {
  return renderBoard(GobangMap, { room }, playRows("gobang", room.status), title);
};

export const getTeamUserId = (room: GobangRoom, team: GobangTeam) => {
  return Object.values(room.players).find((player) => player.team === team)?.userId;
};
