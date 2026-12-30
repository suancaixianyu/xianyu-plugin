import { playRows } from "@src/shared/buttons";
import { renderBoard } from "@src/infrastructure/render/board";
import type { ChineseChessRoom, ChineseChessTeam } from "@src/features/chinese-chess/domain/state";
import ChineseChessMap from "@src/features/chinese-chess/presentation/map";

export { getEventUserId, getEventNickname } from "@src/infrastructure/platform/player";

export const parseRequestedTeam = (event): ChineseChessTeam | null => {
  const text = String(event.MessageText ?? "").trim();
  const match = text.match(/[黑红]/);
  return (match?.[0] as ChineseChessTeam | undefined) ?? null;
};

export const renderChineseChessMessage = async (room: ChineseChessRoom, title?: string) => {
  return renderBoard(
    ChineseChessMap,
    {
      room,
      viewTeam: room.state.current,
    },
    playRows("chinese-chess", room.status, !!room.undoRequest),
    title,
  );
};
