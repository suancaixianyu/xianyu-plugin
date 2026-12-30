import { playMove } from "./services/game.js";
import { boardRooms, roomPlayers } from "../../services/game-room.js";
import { gameSession } from "../../services/game-session.js";
import { CHINESE_CHESS_GAME } from "./domain/game.js";
import { CHINESE_CHESS_COLS, CHINESE_CHESS_ROWS, createChineseChessRoom, pointKey } from "./domain/state.js";
import { parseChineseChessCoordinateMove, parseChineseChessNotationMove } from "./domain/parser.js";
import { identity } from "../../services/tool-session.js";

// src/features/chinese-chess/expose.ts
const snapshotChineseChess = (guid, room) => ({
	game: CHINESE_CHESS_GAME,
	guid,
	status: room.status,
	current: room.state.current,
	winner: room.winner,
	coordinateSystem: {
		origin: "左上角",
		input: "A1 至 J9",
		boardIndex: "board[row][col]"
	},
	board: Array.from({ length: 10 }, (_, row) => Array.from({ length: 9 }, (_, col) => {
		const key = pointKey({
			row,
			col
		});
		return {
			piece: room.state.board[key],
			owner: room.state.ownership[key]
		};
	})),
	lastMove: room.state.lastMove ? structuredClone(room.state.lastMove) : void 0,
	players: roomPlayers(room)
});
const chineseChessSnapshot = (input) => {
	const guid = String(input.guid ?? "").trim();
	const room = guid ? boardRooms.getRoomByGuid(guid, CHINESE_CHESS_GAME) : void 0;
	return room ? snapshotChineseChess(guid, room) : null;
};
const chineseChessStart = (input) => {
	const scope = identity(input);
	if ("error" in scope) return {
		ok: false,
		error: scope.error
	};
	const room = boardRooms.getRoomByGuid(scope.guid, "chinese-chess") ?? createChineseChessRoom();
	if (!room.players[scope.event.UserId]) {
		const count = Object.keys(room.players).length;
		if (count >= 2 || room.status === "finished") return {
			ok: false,
			error: "当前对局无法加入"
		};
		const team = count === 0 ? "红" : "黑";
		room.players[scope.event.UserId] = {
			userId: scope.event.UserId,
			nickname: input.nickname || scope.event.UserId,
			team
		};
		if (count === 1) room.status = "playing";
	}
	boardRooms.saveRoomByGuid(scope.guid, CHINESE_CHESS_GAME, room);
	gameSession.activate(scope.event, CHINESE_CHESS_GAME);
	return {
		ok: true,
		snapshot: snapshotChineseChess(scope.guid, room)
	};
};
const chineseChessAction = (input) => {
	const scope = identity(input);
	if ("error" in scope) return {
		ok: false,
		error: scope.error
	};
	const room = boardRooms.getRoomByGuid(scope.guid, CHINESE_CHESS_GAME);
	if (!room || room.status !== "playing") return {
		ok: false,
		error: "当前没有进行中的中国象棋对局"
	};
	const raw = String(input.move ?? "").trim();
	const intent = parseChineseChessCoordinateMove(raw) ?? parseChineseChessCoordinateMove(`移子 ${raw}`) ?? parseChineseChessNotationMove(raw, room, scope.event.UserId);
	if (!intent) return {
		ok: false,
		error: "走法格式不正确"
	};
	const result = playMove(scope.event, room, scope.event.UserId, intent);
	if (!result.ok) return {
		ok: false,
		error: result.message,
		snapshot: snapshotChineseChess(scope.guid, room)
	};
	return {
		ok: true,
		check: result.check,
		snapshot: snapshotChineseChess(scope.guid, room)
	};
};
const chineseChessExit = (input) => {
	const scope = identity(input);
	if ("error" in scope) return {
		ok: false,
		error: scope.error
	};
	const room = boardRooms.getRoomByGuid(scope.guid, CHINESE_CHESS_GAME);
	if (!room) return {
		ok: true,
		ended: false
	};
	if (!room.players[scope.event.UserId]) return {
		ok: false,
		error: "只有对局参与者可以结束对局"
	};
	boardRooms.removeRoom(scope.event, CHINESE_CHESS_GAME);
	gameSession.deactivate(scope.event, CHINESE_CHESS_GAME);
	return {
		ok: true,
		ended: true,
		winner: Object.values(room.players).find((player) => player.userId !== scope.event.UserId)?.team
	};
};

export { chineseChessAction, chineseChessExit, chineseChessSnapshot, chineseChessStart };