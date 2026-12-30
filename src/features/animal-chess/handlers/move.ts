import { Text, useMessage } from "alemonjs";
import { boardRooms } from "@src/services/game-room";
import { gameSession } from "@src/services/game-session";
import {
  ANIMAL_CHESS_GAME,
  applyAnimalChessMove,
  parseAnimalChessMove,
  validateAnimalChessMove,
  type AnimalChessRoom,
  type AnimalChessTeam,
} from "@src/features/animal-chess/domain/game";
import { getEventUserId, renderAnimalChessMessage } from "@src/features/animal-chess/handlers/shared";

export default async (event) => {
  const [message] = useMessage(event);
  const userId = getEventUserId(event);
  const room = boardRooms.getRoom(event, ANIMAL_CHESS_GAME) as AnimalChessRoom | undefined;

  if (!room || room.status === "finished") {
    await message.send(format(Text("请先发起并加入斗兽棋。")));
    return;
  }

  if (room.status === "waiting") {
    await message.send(format(Text("斗兽棋正在等待第二位玩家加入。")));
    return;
  }

  const intent = parseAnimalChessMove(String(event.MessageText ?? ""));
  if (!intent) {
    await message.send(format(Text("移动格式不正确，可发送“移动 A0 B0”。")));
    return;
  }

  const result = validateAnimalChessMove(room, intent, userId);
  if (!result.ok) {
    await message.send(format(Text(result.message ?? "移动不正确")));
    return;
  }

  const team = room.players[userId].team as AnimalChessTeam;
  applyAnimalChessMove(room, intent, team);

  if (result.win) {
    room.status = "finished";
    room.winner = team;
    boardRooms.saveRoom(event, ANIMAL_CHESS_GAME, room);
    gameSession.deactivate(event, ANIMAL_CHESS_GAME);
    await message.send(await renderAnimalChessMessage(room, `恭喜${team}队获得胜利！`));
    return;
  }

  boardRooms.saveRoom(event, ANIMAL_CHESS_GAME, room);
  gameSession.activate(event, ANIMAL_CHESS_GAME);
  await message.send(await renderAnimalChessMessage(room));
};
