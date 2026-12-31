import { GOBANG_SIZE } from "./state.js";

// src/features/gobang/domain/parser.ts
const movePattern = /^(?:五子棋)?(?:落子\s*)?(\d+)[^\d]+(\d+)$/;
const parseGobangMove = (input) => {
	const match = input.trim().replace(/^\//, "").match(movePattern);
	if (!match) return null;
	const col = Number(match[1]) - 1;
	const row = Number(match[2]) - 1;
	if (!Number.isInteger(row) || !Number.isInteger(col)) return null;
	if (row < 0 || row >= 17 || col < 0 || col >= 17) return null;
	return {
		row,
		col
	};
};

export { movePattern, parseGobangMove };