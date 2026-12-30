import { sendCard, sendText } from "@src/infrastructure/platform/card";
import { menuRows } from "@src/shared/buttons";
import { Text, useMessage } from "alemonjs";
import { boardRooms } from "@src/services/game-room";
import { gameSession } from "@src/services/game-session";
import { CHINESE_CHESS_GAME } from "@src/features/chinese-chess/domain/game";
import type { ChineseChessRoom } from "@src/features/chinese-chess/domain/state";
import { getEventUserId, renderChineseChessMessage } from "@src/features/chinese-chess/handlers/shared";

export default async (event) => {
  const [message] = useMessage(event);
  const userId = getEventUserId(event);
  const room = boardRooms.getRoom(event, CHINESE_CHESS_GAME) as ChineseChessRoom | undefined;

  if (!room) {
    await message.send(format(Text("没有正在进行的中国象棋。")));
    return;
  }

  if (!room.players[userId]) {
    await message.send(format(Text("你还没加入中国象棋，不能结束本局。")));
    return;
  }

  const loser = room.players[userId].team;
  const winner = loser === "红" ? "黑" : "红";
  boardRooms.removeRoom(event, CHINESE_CHESS_GAME);
  gameSession.deactivate(event, CHINESE_CHESS_GAME);
  if (room.status !== "playing") {
    await sendText(event, "中国象棋已结束，房间已关闭。", menuRows("chinese-chess"));
    return;
  }
  room.undoRequest = undefined;
  room.status = "finished";
  room.winner = winner;
  await sendCard(event, await renderChineseChessMessage(room, `中国象棋已结束，${winner}方获胜。`));
};
