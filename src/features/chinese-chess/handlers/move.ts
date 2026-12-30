import { sendCard } from "@src/infrastructure/platform/card";
import { playMove } from "../services/game";
import { Text, useMessage } from "alemonjs";
import { boardRooms } from "@src/services/game-room";
import { gameSession } from "@src/services/game-session";
import { CHINESE_CHESS_GAME } from "@src/features/chinese-chess/domain/game";
import {
  parseChineseChessCoordinateMove,
  parseChineseChessNotationMove,
} from "@src/features/chinese-chess/domain/parser";
import type { ChineseChessRoom } from "@src/features/chinese-chess/domain/state";
import { getEventUserId, renderChineseChessMessage } from "@src/features/chinese-chess/handlers/shared";

export default async (event) => {
  const [message] = useMessage(event);
  const userId = getEventUserId(event);
  const room = boardRooms.getRoom(event, CHINESE_CHESS_GAME) as ChineseChessRoom | undefined;

  if (!room || room.status === "waiting") {
    await message.send(format(Text("请先发送 /发起中国象棋 或 /加入中国象棋。")));
    return;
  }

  if (room.status === "finished") {
    await message.send(format(Text("本局中国象棋已经结束，请重新发起。")));
    return;
  }

  const raw = String(event.MessageText ?? "").trim();
  const intent = parseChineseChessCoordinateMove(raw) ?? parseChineseChessNotationMove(raw, room, userId);

  if (!intent) {
    await message.send(format(Text("指令不正确。可使用“/移子 D1 E1”或“/兵一进一”。")));
    return;
  }

  const result = playMove(event, room, userId, intent);
  if (!result.ok) {
    await message.send(format(Text(result.message ?? "移动不正确")));
    return;
  }

  if (result.win) {
    await sendCard(event, await renderChineseChessMessage(room, `恭喜${room.winner}方获得胜利！`));
    return;
  }

  gameSession.activate(event, CHINESE_CHESS_GAME);
  await sendCard(
    event,
    await renderChineseChessMessage(room, result.check ? `${room.state.current}方被将军。` : undefined),
  );
};
