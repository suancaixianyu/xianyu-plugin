import { sendCard } from "../../../infrastructure/platform/card.js";
import { boardRooms } from "../../../services/game-room.js";
import { gameSession } from "../../../services/game-session.js";
import { ANIMAL_CHESS_GAME, createAnimalChessRoom } from "../domain/game.js";
import { getEventNickname, getEventUserId } from "../../../infrastructure/platform/player.js";
import { parseRequestedTeam, renderAnimalChessMessage } from "./shared.js";
import { Text, useMessage } from "alemonjs";

// src/features/animal-chess/handlers/join.ts
const getNextTeam = (room, requested) => {
	const playerCount = Object.keys(room.players).length;
	if (playerCount === 0) return "红";
	if (playerCount === 1) return "蓝";
	return requested;
};
var join_default = async (event) => {
	const [message] = useMessage(event);
	const userId = getEventUserId(event);
	const nickname = getEventNickname(event);
	const requestedTeam = parseRequestedTeam(event);
	const existing = boardRooms.getRoom(event, ANIMAL_CHESS_GAME);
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
		team
	};
	if (Object.keys(room.players).length >= 2) room.status = "playing";
	boardRooms.saveRoom(event, ANIMAL_CHESS_GAME, room);
	gameSession.activate(event, ANIMAL_CHESS_GAME);
	if (room.status === "waiting") {
		await sendCard(event, await renderAnimalChessMessage(room, `${nickname} 发起了斗兽棋，执红先手。其他玩家发送“/加入斗兽棋”。`));
		return;
	}
	await sendCard(event, await renderAnimalChessMessage(room, `${nickname} 加入斗兽棋，加入${team}队。`));
};

export { join_default as default };