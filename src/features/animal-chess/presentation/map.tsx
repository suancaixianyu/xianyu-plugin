import { Sprite } from "@src/shared/components/Artwork";
import React from "react";
import { BoardPage } from "@src/shared/components/Page";
import type {
  AnimalChessCell,
  AnimalChessRoom,
  AnimalChessTeam,
} from "@src/features/animal-chess/domain/game";
import {
  ANIMAL_CHESS_COLS,
  ANIMAL_CHESS_ROWS,
  formatAnimalChessPoint,
} from "@src/features/animal-chess/domain/game";

const cellSize = 94;
const axisSize = 42;
const boardWidth = axisSize * 2 + cellSize * ANIMAL_CHESS_COLS;
const boardHeight = axisSize * 2 + cellSize * ANIMAL_CHESS_ROWS;

const terrainColors: Record<AnimalChessCell["terrain"], string> = {
  空: "#c8e5a4",
  河: "#78cbea",
  井: "#f3bd6a",
  穴: "#ce914d",
};

const teamColors: Record<AnimalChessTeam, string> = {
  红: "#b91c1c",
  蓝: "#2563eb",
};

const getCellLabel = (cell: AnimalChessCell) => {
  if (cell.terrain === "河") return "河";
  if (cell.terrain === "井") return "陷";
  return "";
};

const getCurrentPlayerName = (room: AnimalChessRoom) =>
  Object.values(room.players).find((player) => player.team === room.state.current)?.nickname ?? "";

export default function AnimalChessMap({ room }: { room: AnimalChessRoom }) {
  const cells = room.state.board.flatMap((row, rowIndex) =>
    row.map((cell, colIndex) => ({
      cell,
      row: rowIndex,
      col: colIndex,
      key: formatAnimalChessPoint({ row: rowIndex, col: colIndex }),
      isLastMove:
        (room.state.lastMove?.from.row === rowIndex && room.state.lastMove?.from.col === colIndex) ||
        (room.state.lastMove?.to.row === rowIndex && room.state.lastMove?.to.col === colIndex),
    })),
  );

  const done = room.status === "finished";
  return (
    <BoardPage
      id="animal-chess"
      done={done}
      status={
        done
          ? (room.winner || "") + "队获胜"
          : room.status === "waiting"
            ? "等待加入"
            : room.state.current + "队行动"
      }
      player={done ? "" : getCurrentPlayerName(room)}
      stats={["红队  vs  蓝队", "已走 " + room.state.moveCount + " 步"]}
      hint={
        done
          ? "发送 /再来一局 沿用上局设置"
          : room.status === "waiting"
            ? "发送 /加入斗兽棋 参与对局"
            : "/移动 A0 B0　·　行 A–I，列 0–6"
      }
    >
      <div
        style={{
          position: "relative",
          width: `${boardWidth}px`,
          height: `${boardHeight}px`,
          background: "#a4cc8a",
          border: "6px solid #2c674e",
          boxSizing: "border-box",
        }}
      >
        {Array.from({ length: ANIMAL_CHESS_ROWS }).map((_, row) => (
          <div
            key={`row-${row}`}
            style={{
              position: "absolute",
              left: "4px",
              top: `${axisSize + row * cellSize + 29}px`,
              width: `${axisSize - 8}px`,
              textAlign: "center",
              fontSize: "20px",
              fontWeight: 800,
            }}
          >
            {String.fromCharCode(65 + row)}
          </div>
        ))}

        {Array.from({ length: ANIMAL_CHESS_COLS }).map((_, col) => (
          <div
            key={`col-${col}`}
            style={{
              position: "absolute",
              left: `${axisSize + col * cellSize + 29}px`,
              top: "10px",
              width: "28px",
              textAlign: "center",
              fontSize: "20px",
              fontWeight: 800,
            }}
          >
            {col}
          </div>
        ))}

        {cells.map(({ cell, row, col, key, isLastMove }) => (
          <div
            key={key}
            style={{
              position: "absolute",
              left: `${axisSize + col * cellSize}px`,
              top: `${axisSize + row * cellSize}px`,
              width: `${cellSize}px`,
              height: `${cellSize}px`,
              boxSizing: "border-box",
              border: "2px solid #6a4827",
              background: terrainColors[cell.terrain],
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: "4px",
                top: "3px",
                fontSize: "13px",
                fontWeight: 700,
                color: "rgba(49,35,18,0.72)",
              }}
            >
              {key}
            </div>
            {isLastMove ? (
              <div
                style={{
                  position: "absolute",
                  inset: "5px",
                  border: "4px solid #f7e26b",
                  boxSizing: "border-box",
                }}
              />
            ) : null}
            {cell.piece !== "空" && cell.owner !== "0" ? (
              <div
                style={{
                  position: "relative",
                  top: 4,
                  borderRadius: "50%",
                  background: "#fff7dd",
                  border: `4px solid ${teamColors[cell.owner]}`,
                  padding: 2,
                }}
              >
                <Sprite name={cell.piece} size={58} />
                <b
                  style={{
                    position: "absolute",
                    right: -8,
                    bottom: -5,
                    background: teamColors[cell.owner],
                    color: "white",
                    borderRadius: "50%",
                    fontSize: 19,
                    lineHeight: "28px",
                    textAlign: "center",
                    width: 28,
                    boxShadow: "0 0 0 2px #fff7dd",
                  }}
                >
                  {cell.piece}
                </b>
              </div>
            ) : cell.terrain === "穴" ? (
              <Sprite name="穴" size={64} />
            ) : (
              <b style={{ color: cell.terrain === "河" ? "#246d91" : "#914920" }}>{getCellLabel(cell)}</b>
            )}
          </div>
        ))}
      </div>
    </BoardPage>
  );
}
