import { menuRows } from "@src/shared/buttons";
import { sendCard, sendText } from "@src/infrastructure/platform/card";
import { playMove } from "../services/game";
import { Text, useMessage } from "alemonjs";
import { boardRooms } from "@src/services/game-room";
import { gameSession } from "@src/services/game-session";
import {
  ANIMAL_CHESS_GAME,
  parseAnimalChessMove,
  type AnimalChessRoom,
} from "@src/features/animal-chess/domain/game";
import { getEventUserId, renderAnimalChessMessage } from "@src/features/animal-chess/handlers/shared";

export default async (event) => {
  const [message] = useMessage(event);
  const userId = getEventUserId(event);
  const room = boardRooms.getRoom(event, ANIMAL_CHESS_GAME) as AnimalChessRoom | undefined;

  if (!room || room.status === "finished") {
    await sendText(event, "请先发送 /发起斗兽棋 或 /加入斗兽棋。", menuRows("animal-chess"));
    return;
  }

  if (room.status === "waiting") {
    await sendText(event, "斗兽棋正在等待第二位玩家加入。", menuRows("animal-chess"));
    return;
  }

  const intent = parseAnimalChessMove(String(event.MessageText ?? ""));
  if (!intent) {
    await message.send(format(Text("行用字母 A 到 I，列用数字 0 到 6。请发送 /斗兽棋移动 A0 B0（起点 终点）。")));
    return;
  }

  const result = playMove(event, room, userId, intent);
  if (!result.ok) {
    await message.send(format(Text(result.message ?? "移动不正确")));
    return;
  }

  if (result.win) {
    await sendCard(event, await renderAnimalChessMessage(room, `恭喜${room.winner}队获得胜利！`));
    return;
  }

  gameSession.activate(event, ANIMAL_CHESS_GAME);
  await sendCard(event, await renderAnimalChessMessage(room));
};
