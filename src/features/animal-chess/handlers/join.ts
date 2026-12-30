import { sendCard } from "@src/infrastructure/platform/card";
import { Text, useMessage } from "alemonjs";
import { boardRooms } from "@src/services/game-room";
import { gameSession } from "@src/services/game-session";
import {
  ANIMAL_CHESS_GAME,
  createAnimalChessRoom,
  type AnimalChessRoom,
  type AnimalChessTeam,
} from "@src/features/animal-chess/domain/game";
import {
  getEventNickname,
  getEventUserId,
  parseRequestedTeam,
  renderAnimalChessMessage,
} from "@src/features/animal-chess/handlers/shared";

const getNextTeam = (room: AnimalChessRoom, requested: AnimalChessTeam | null) => {
  const playerCount = Object.keys(room.players).length;

  if (playerCount === 0) return "红" as const;
  if (playerCount === 1) return "蓝" as const;
  return requested;
};

export default async (event) => {
  const [message] = useMessage(event);
  const userId = getEventUserId(event);
  const nickname = getEventNickname(event);
  const requestedTeam = parseRequestedTeam(event);
  const existing = boardRooms.getRoom<AnimalChessRoom["state"]>(event, ANIMAL_CHESS_GAME);
  const room = existing && existing.status !== "finished" ? existing : createAnimalChessRoom();

  if (room.players[userId]) {
    gameSession.activate(event, ANIMAL_CHESS_GAME);
    await message.send(format(Text(`你已加入斗兽棋，当前是${room.players[userId].team}队。`)));
    return;
  }

  const team = getNextTeam(room, requestedTeam);
  if (!team) {
    await message.send(format(Text("当前已有对局，请发送“/加入斗兽棋红”或“/加入斗兽棋蓝”加入队伍。")));
    return;
  }

  room.players[userId] = {
    userId,
    nickname,
    team,
  };

  if (Object.keys(room.players).length >= 2) {
    room.status = "playing";
  }

  boardRooms.saveRoom(event, ANIMAL_CHESS_GAME, room);
  gameSession.activate(event, ANIMAL_CHESS_GAME);

  if (room.status === "waiting") {
    await sendCard(
      event,
      await renderAnimalChessMessage(room, `${nickname} 发起了斗兽棋，执红先手。其他玩家发送“/加入斗兽棋”。`),
    );
    return;
  }

  await sendCard(event, await renderAnimalChessMessage(room, `${nickname} 加入斗兽棋，加入${team}队。`));
};
