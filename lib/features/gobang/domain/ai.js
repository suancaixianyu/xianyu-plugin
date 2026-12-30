import { GOBANG_SIZE, getGobangTeamSymbol } from "./state.js";
import { checkGobangWin, countDirection } from "./rules.js";

// src/features/gobang/domain/ai.ts
const toGobangCoordinate = (point) => ({
	x: point.col + 1,
	y: point.row + 1
});
/** 返回指定棋方下一手即可获胜的所有空位，内部坐标仍是 row/col。 */
const findGobangWinningMoves = (board, team) => {
	const symbol = getGobangTeamSymbol(team);
	const wins = [];
	for (let row = 0; row < 17; row += 1) for (let col = 0; col < 17; col += 1) {
		if (board[row][col] !== "-") continue;
		const point = {
			row,
			col
		};
		board[row][col] = symbol;
		const winsHere = checkGobangWin(board, point);
		board[row][col] = "-";
		if (winsHere) wins.push(point);
	}
	return wins;
};
/**
* 给外部 AI 的战术建议。白棋能直接获胜时优先先赢；否则优先阻止黑棋下一手获胜。
* 这里只处理确定的一手胜负，最终落点和其他中盘策略仍交由订阅的 AI 决定。
*/
const analyzeGobangTactics = (board) => {
	const whiteWinningPoints = findGobangWinningMoves(board, "白");
	const blackWinningPoints = findGobangWinningMoves(board, "黑");
	const whiteWinningMoves = whiteWinningPoints.map(toGobangCoordinate);
	const blackWinningMoves = blackWinningPoints.map(toGobangCoordinate);
	const priorityMoves = whiteWinningMoves.length > 0 ? whiteWinningMoves : blackWinningMoves;
	const recommendedMoves = rankGobangAiMoves(board).map((move) => ({
		...toGobangCoordinate(move),
		score: move.score
	}));
	return {
		whiteWinningMoves,
		blackWinningMoves,
		priorityMoves,
		priorityReason: whiteWinningMoves.length > 0 ? "白棋本回合可直接获胜，建议优先落在 whiteWinningMoves 之一。" : blackWinningMoves.length > 0 ? "黑棋下一手可直接获胜，建议优先落在 blackWinningMoves 之一进行封堵。" : "当前没有一手必胜或必须封堵点。",
		recommendedMoves
	};
};
const evaluateLineCount = (count) => {
	if (count <= 0) return 0;
	if (count === 1) return 10;
	if (count === 2) return 100;
	if (count === 3) return 1e3;
	return 1e4;
};
const evaluateGobangMove = (board, point, symbol) => {
	return [
		[0, 1],
		[1, 0],
		[1, 1],
		[1, -1]
	].reduce((score, [rowStep, colStep]) => {
		const count = countDirection(board, point, symbol, rowStep, colStep) + countDirection(board, point, symbol, -rowStep, -colStep);
		return score + evaluateLineCount(count);
	}, 0);
};
/**
* 复用内置 AI 的攻防评分，返回由高到低的候选空位。
* 分数同时考虑白棋延长连线、阻止黑棋连线和靠近棋盘中心。
*/
const rankGobangAiMoves = (board, limit = 8) => {
	const aiSymbol = getGobangTeamSymbol("白");
	const humanSymbol = getGobangTeamSymbol("黑");
	const candidates = [];
	for (let row = 0; row < 17; row += 1) for (let col = 0; col < 17; col += 1) {
		if (board[row][col] !== "-") continue;
		const point = {
			row,
			col
		};
		const attackScore = evaluateGobangMove(board, point, aiSymbol) + 8;
		const defendScore = evaluateGobangMove(board, point, humanSymbol);
		const centerScore = 17 - Math.abs(row - 8) - Math.abs(col - 8);
		candidates.push({
			...point,
			score: Math.max(attackScore, defendScore) + centerScore
		});
	}
	return candidates.sort((a, b) => b.score - a.score || a.row - b.row || a.col - b.col).slice(0, Math.max(1, limit));
};
const chooseGobangAiMove = (room) => {
	const [best] = rankGobangAiMoves(room.state.board, 1);
	return best ? {
		row: best.row,
		col: best.col
	} : null;
};

export { analyzeGobangTactics, chooseGobangAiMove, findGobangWinningMoves, rankGobangAiMoves };