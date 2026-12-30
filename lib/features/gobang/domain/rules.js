import { GOBANG_SIZE } from "./state.js";

// src/features/gobang/domain/rules.ts
const countDirection = (board, point, symbol, rowStep, colStep) => {
	let row = point.row + rowStep;
	let col = point.col + colStep;
	let count = 0;
	while (row >= 0 && row < 17 && col >= 0 && col < 17 && board[row][col] === symbol) {
		count += 1;
		row += rowStep;
		col += colStep;
	}
	return count;
};
const checkGobangWin = (board, point) => {
	const symbol = board[point.row]?.[point.col];
	if (!symbol || symbol === "-") return false;
	return [
		[0, 1],
		[1, 0],
		[1, 1],
		[1, -1]
	].some(([rowStep, colStep]) => {
		return 1 + countDirection(board, point, symbol, rowStep, colStep) + countDirection(board, point, symbol, -rowStep, -colStep) >= 5;
	});
};

export { checkGobangWin, countDirection };