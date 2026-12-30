import { menuRows } from "../../../shared/buttons.js";
import { sendCard, sendText } from "../../../infrastructure/platform/card.js";
import { boardRooms } from "../../../services/game-room.js";
import { gameSession } from "../../../services/game-session.js";
import { checkGobangWin } from "../domain/rules.js";
import { chooseGobangAiMove } from "../domain/ai.js";
import { GOBANG_AGENT_USER_ID, GOBANG_AI_USER_ID, GOBANG_GAME, getGobangPlayerTeam, isGobangBoardFull, placeGobangMove } from "../domain/state.js";
import { parseGobangMove } from "../domain/parser.js";
import { requestGobangAgentTurn } from "../services/agent.js";
import { getEventUserId } from "../../../infrastructure/platform/player.js";
import { renderGobangMessage } from "./shared.js";
import { Text, useMessage } from "alemonjs";

// src/features/gobang/handlers/move.ts
const finishRoom = (event, room, title) => {
	room.status = "finished";
	if (room.state.lastMove && checkGobangWin(room.state.board, room.state.lastMove)) room.winner = room.state.current === "白" ? "黑" : "白";
	boardRooms.saveRoom(event, GOBANG_GAME, room);
	gameSession.deactivate(event, GOBANG_GAME);
	return renderGobangMessage(room, title);
};
var move_default = async (event, next) => {
	const [message] = useMessage(event);
	const userId = getEventUserId(event);
	const room = boardRooms.getRoom(event, GOBANG_GAME);
	if ((!room || room.status === "finished") && /五子棋落子/.test(event.MessageText)) return sendText(event, "请先开始五子棋。", menuRows("gobang"));
	if (!room || room.status === "finished") {
		if (typeof next === "function") await next();
		return;
	}
	if (room.status === "waiting") {
		await sendText(event, "五子棋正在等待第二位玩家加入。", [[["加入", "/加入五子棋"], ["查看棋盘", "/查看棋盘 五子棋"]]]);
		return;
	}
	const team = getGobangPlayerTeam(room, userId);
	if (!team || userId === "__gobang_ai__") {
		await message.send(format(Text("你还没加入五子棋，不能落子。")));
		return;
	}
	if (team !== room.state.current) {
		await message.send(format(Text(`当前不是你的回合，现在轮到${room.state.current}棋。`)));
		return;
	}
	const point = parseGobangMove(String(event.MessageText ?? ""));
	if (!point) {
		await message.send(format(Text("落子格式不正确，请按“/落子 横坐标 纵坐标”发送，例如“/落子 8 8”。")));
		return;
	}
	if (room.state.board[point.row][point.col] !== "-") {
		await message.send(format(Text("此处已有棋子。")));
		return;
	}
	placeGobangMove(room, team, point);
	if (checkGobangWin(room.state.board, point)) {
		const winner = room.players[userId]?.nickname || `${team}棋`;
		await sendCard(event, await finishRoom(event, room, `${winner} 获胜！`));
		return;
	}
	if (isGobangBoardFull(room.state.board)) {
		await sendCard(event, await finishRoom(event, room, "棋盘已满，本局平局。"));
		return;
	}
	if (room.state.mode === "ai") {
		const aiPoint = chooseGobangAiMove(room);
		if (aiPoint) {
			placeGobangMove(room, "白", aiPoint);
			if (checkGobangWin(room.state.board, aiPoint)) {
				await sendCard(event, await finishRoom(event, room, "AI 获胜。"));
				return;
			}
		}
		if (isGobangBoardFull(room.state.board)) {
			await sendCard(event, await finishRoom(event, room, "棋盘已满，本局平局。"));
			return;
		}
	}
	if (room.state.mode === "agent") {
		const beforeMoveCount = room.state.moveCount;
		const result = await requestGobangAgentTurn(event.guid, room);
		const activeRoom = boardRooms.getRoom(event, GOBANG_GAME);
		if (activeRoom !== room) return;
		if (!(room.state.moveCount > beforeMoveCount)) {
			const fallbackPoint = chooseGobangAiMove(room);
			if (fallbackPoint) placeGobangMove(room, "白", fallbackPoint);
			const reason = result.ok ? "未调用游戏工具" : result.reason || "不可用";
			if (room.state.lastMove && checkGobangWin(room.state.board, room.state.lastMove)) {
				await sendCard(event, await finishRoom(event, room, `Aichat 未完成落子（${reason}），本回合已由内置 AI 补位并获胜。`));
				return;
			}
		}
		if (isGobangBoardFull(room.state.board)) {
			await sendCard(event, await finishRoom(event, room, "棋盘已满，本局平局。"));
			return;
		}
		if (activeRoom.status === "finished") {
			const winner = room.players["__gobang_agent__"]?.nickname || "Aichat";
			await sendCard(event, await finishRoom(event, room, `${winner} 获胜。`));
			return;
		}
	}
	boardRooms.saveRoom(event, GOBANG_GAME, room);
	gameSession.activate(event, GOBANG_GAME);
	await sendCard(event, await renderGobangMessage(room));
};

export { move_default as default };