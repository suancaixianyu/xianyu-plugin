import { playMove } from "./services/game.js";
import { boardRooms, roomPlayers } from "../../services/game-room.js";
import { gameSession } from "../../services/game-session.js";
import { ANIMAL_CHESS_GAME, createAnimalChessRoom, parseAnimalChessMove } from "./domain/game.js";
import { identity } from "../../services/tool-session.js";

// src/features/animal-chess/expose.ts
const snapshotAnimalChess = (guid, room) => ({
	game: ANIMAL_CHESS_GAME,
	guid,
	status: room.status,
	current: room.state.current,
	winner: room.winner,
	coordinateSystem: {
		origin: "左上角",
		input: "A0 至 I6",
		boardIndex: "board[row][col]"
	},
	board: room.state.board.map((row) => row.map((cell) => ({ ...cell }))),
	lastMove: room.state.lastMove ? structuredClone(room.state.lastMove) : void 0,
	moveCount: room.state.moveCount,
	players: roomPlayers(room)
});
const animalChessSnapshot = (input) => {
	const guid = String(input.guid ?? "").trim();
	const room = guid ? boardRooms.getRoomByGuid(guid, ANIMAL_CHESS_GAME) : void 0;
	return room ? snapshotAnimalChess(guid, room) : null;
};
const animalChessStart = (input) => {
	const scope = identity(input);
	if ("error" in scope) return {
		ok: false,
		error: scope.error
	};
	const room = boardRooms.getRoomByGuid(scope.guid, "animal-chess") ?? createAnimalChessRoom();
	if (!room.players[scope.event.UserId]) {
		const count = Object.keys(room.players).length;
		if (count >= 2 || room.status === "finished") return {
			ok: false,
			error: "当前对局无法加入"
		};
		const team = count === 0 ? "红" : "蓝";
		room.players[scope.event.UserId] = {
			userId: scope.event.UserId,
			nickname: input.nickname || scope.event.UserId,
			team
		};
		if (count === 1) room.status = "playing";
	}
	boardRooms.saveRoomByGuid(scope.guid, ANIMAL_CHESS_GAME, room);
	gameSession.activate(scope.event, ANIMAL_CHESS_GAME);
	return {
		ok: true,
		snapshot: snapshotAnimalChess(scope.guid, room)
	};
};
const animalChessAction = (input) => {
	const scope = identity(input);
	if ("error" in scope) return {
		ok: false,
		error: scope.error
	};
	const room = boardRooms.getRoomByGuid(scope.guid, ANIMAL_CHESS_GAME);
	if (!room || room.status !== "playing") return {
		ok: false,
		error: "当前没有进行中的斗兽棋对局"
	};
	const raw = String(input.move ?? "").trim();
	const intent = parseAnimalChessMove(raw) ?? parseAnimalChessMove(`移动 ${raw}`);
	if (!intent) return {
		ok: false,
		error: "走法格式不正确"
	};
	const result = playMove(scope.event, room, scope.event.UserId, intent);
	if (!result.ok) return {
		ok: false,
		error: result.message,
		snapshot: snapshotAnimalChess(scope.guid, room)
	};
	return {
		ok: true,
		snapshot: snapshotAnimalChess(scope.guid, room)
	};
};
const animalChessExit = (input) => {
	const scope = identity(input);
	if ("error" in scope) return {
		ok: false,
		error: scope.error
	};
	const room = boardRooms.getRoomByGuid(scope.guid, ANIMAL_CHESS_GAME);
	if (!room) return {
		ok: true,
		ended: false
	};
	if (!room.players[scope.event.UserId]) return {
		ok: false,
		error: "只有对局参与者可以结束对局"
	};
	boardRooms.removeRoom(scope.event, ANIMAL_CHESS_GAME);
	gameSession.deactivate(scope.event, ANIMAL_CHESS_GAME);
	return {
		ok: true,
		ended: true,
		winner: Object.values(room.players).find((player) => player.userId !== scope.event.UserId)?.team
	};
};

export { animalChessAction, animalChessExit, animalChessSnapshot, animalChessStart };