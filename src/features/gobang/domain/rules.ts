import { GOBANG_SIZE, type GobangCell, type GobangPoint } from "./state";

export const countDirection = (
  board: GobangCell[][],
  point: GobangPoint,
  symbol: GobangCell,
  rowStep: number,
  colStep: number
) => {
  let row = point.row + rowStep;
  let col = point.col + colStep;
  let count = 0;

  while (
    row >= 0 &&
    row < GOBANG_SIZE &&
    col >= 0 &&
    col < GOBANG_SIZE &&
    board[row][col] === symbol
  ) {
    count += 1;
    row += rowStep;
    col += colStep;
  }

  return count;
};

export const checkGobangWin = (board: GobangCell[][], point: GobangPoint) => {
  const symbol = board[point.row]?.[point.col];
  if (!symbol || symbol === "-") {
    return false;
  }

  const directions = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ] as const;

  return directions.some(([rowStep, colStep]) => {
    const count =
      1 +
      countDirection(board, point, symbol, rowStep, colStep) +
      countDirection(board, point, symbol, -rowStep, -colStep);
    return count >= 5;
  });
};
