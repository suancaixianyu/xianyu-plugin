import { boardRooms } from "../../../services/game-room.js";
import { checkGobangWin } from "../domain/rules.js";
import { analyzeGobangTactics } from "../domain/ai.js";
import { GOBANG_AGENT_USER_ID, GOBANG_GAME, isGobangBoardFull, placeGobangMove } from "../domain/state.js";
import { getSelectedOpponent } from "../../../infrastructure/storage/opponents.js";
import { findAgent } from "../../../services/game-agent.js";
import { randomUUID } from "node:crypto";

// src/features/gobang/services/agent.ts
const pendingTurns = /* @__PURE__ */ new Map();
const snapshotGobang = (guid) => {
	const room = boardRooms.getRoomByGuid(guid, GOBANG_GAME);
	if (!room) return null;
	return {
		game: GOBANG_GAME,
		guid,
		status: room.status,
		mode: room.state.mode,
		current: room.state.current,
		coordinateSystem: {
			base: 1,
			origin: "左上角",
			inputOrder: "x y（横坐标、纵坐标）",
			boardIndex: "board[y - 1][x - 1]",
			moveArguments: "gobang_move 传 x（横坐标）和 y（纵坐标）"
		},
		tactics: analyzeGobangTactics(room.state.board),
		board: room.state.board.map((row) => [...row]),
		lastMove: room.state.lastMove ? {
			x: room.state.lastMove.col + 1,
			y: room.state.lastMove.row + 1
		} : void 0,
		moveCount: room.state.moveCount,
		players: Object.values(room.players).map((player) => ({
			userId: player.userId,
			nickname: player.nickname,
			team: player.team
		}))
	};
};
const getPendingTurn = (guid, token) => {
	const pending = pendingTurns.get(guid);
	if (!pending || pending.token !== token) return null;
	if (pending.expiresAt < Date.now()) {
		pendingTurns.delete(guid);
		return null;
	}
	return pending;
};
const moveGobangFromAgent = async (input) => {
	const guid = String(input.guid ?? "").trim();
	const row = Number(input.row);
	const col = Number(input.col);
	if (!guid || !Number.isInteger(row) || !Number.isInteger(col)) return {
		ok: false,
		error: "guid、row、col 必须有效"
	};
	const pending = getPendingTurn(guid, String(input.token ?? ""));
	if (!pending) return {
		ok: false,
		error: "AI 落子令牌无效或已过期"
	};
	if (boardRooms.getRoomByGuid(guid, "gobang") !== pending.room) return {
		ok: false,
		error: "五子棋对局已变更"
	};
	if (pending.completed) return {
		ok: true,
		duplicate: true,
		snapshot: pending.completed
	};
	const room = boardRooms.getRoomByGuid(guid, GOBANG_GAME);
	if (!room || room.status !== "playing" || room.state.mode !== "agent") return {
		ok: false,
		error: "当前没有由 AI 对手接管的五子棋"
	};
	if (room.state.current !== "白" || !room.players["__gobang_agent__"]) return {
		ok: false,
		error: "当前不是 AI 的回合"
	};
	const point = {
		row: row - 1,
		col: col - 1
	};
	if (point.row < 0 || point.col < 0 || point.row >= room.state.board.length || point.col >= room.state.board.length || room.state.board[point.row][point.col] !== "-") return {
		ok: false,
		error: "落子坐标越界或已有棋子"
	};
	placeGobangMove(room, "白", point);
	if (checkGobangWin(room.state.board, point)) {
		room.status = "finished";
		room.winner = "白";
	} else if (isGobangBoardFull(room.state.board)) room.status = "finished";
	boardRooms.saveRoomByGuid(guid, GOBANG_GAME, room);
	const snapshot = snapshotGobang(guid);
	pending.completed = snapshot;
	return {
		ok: true,
		snapshot
	};
};
const requestGobangAgentTurn = async (guid, room) => {
	const safeGuid = String(guid ?? "").trim();
	const opponentId = await getSelectedOpponent(safeGuid);
	if (!safeGuid || !opponentId) return {
		ok: false,
		reason: "当前会话未选择 AI 对手"
	};
	const agent = await findAgent(opponentId, safeGuid);
	if (!agent || agent.descriptor.ready !== true || !agent.descriptor.games?.includes("gobang")) return {
		ok: false,
		reason: "所选 AI 对手未订阅、不可用或不支持五子棋"
	};
	const snapshot = snapshotGobang(safeGuid);
	if (boardRooms.getRoomByGuid(safeGuid, "gobang") !== room || !snapshot || snapshot.status !== "playing" || snapshot.current !== "白") return {
		ok: false,
		reason: "当前不是 AI 的五子棋回合"
	};
	const token = randomUUID();
	pendingTurns.set(safeGuid, {
		room,
		token,
		expiresAt: Date.now() + 12e4
	});
	try {
		return {
			ok: true,
			result: await agent.invoke("takeTurn", {
				game: GOBANG_GAME,
				guid: safeGuid,
				token,
				snapshot
			})
		};
	} catch (error) {
		return {
			ok: false,
			reason: error?.message || "AI 对手处理失败"
		};
	} finally {
		if (pendingTurns.get(safeGuid)?.token === token) pendingTurns.delete(safeGuid);
	}
};
const clearPendingTurns = () => pendingTurns.clear();

export { clearPendingTurns, moveGobangFromAgent, requestGobangAgentTurn, snapshotGobang };