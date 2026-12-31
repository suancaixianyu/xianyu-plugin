import { GOBANG_SIZE, type GobangPoint } from "./state";

export const movePattern = /^(?:五子棋)?(?:落子\s*)?(\d+)[^\d]+(\d+)$/;

export const parseGobangMove = (input: string): GobangPoint | null => {
  const match = input.trim().replace(/^\//, "").match(movePattern);
  if (!match) {
    return null;
  }

  // 面向用户的落子坐标统一采用 x y：第一个数字是横坐标（从左到右），
  // 第二个数字是纵坐标（从上到下）。棋盘内部仍使用 board[row][col]。
  const col = Number(match[1]) - 1;
  const row = Number(match[2]) - 1;

  if (!Number.isInteger(row) || !Number.isInteger(col)) {
    return null;
  }

  if (row < 0 || row >= GOBANG_SIZE || col < 0 || col >= GOBANG_SIZE) {
    return null;
  }

  return { row, col };
};
