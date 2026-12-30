import black from "@src/assets/arcade/stone-black.svg";
import white from "@src/assets/arcade/stone-white.svg";
import React from "react";
import { BoardPage } from "@src/shared/components/Page";
import type { GobangRoom } from "@src/features/gobang/domain/game";
import { GOBANG_SIZE } from "@src/features/gobang/domain/game";

const boardSize = 760;
const boardPadding = 40;
const cellSize = (boardSize - boardPadding * 2) / (GOBANG_SIZE - 1);
const pieceSize = 32;
const axisLabels = Array.from({ length: GOBANG_SIZE }, (_, index) => index + 1);
const axisLabelStyle = {
  position: "absolute",
  width: "28px",
  height: "22px",
  lineHeight: "22px",
  textAlign: "center",
  color: "#3d2513",
  fontSize: "18px",
  fontWeight: 700,
} as const;

const getPlayerName = (room: GobangRoom) => {
  return Object.values(room.players).find((player) => player.team === room.state.current)?.nickname ?? "";
};

export default function GobangMap({ room }: { room: GobangRoom }) {
  const cells = room.state.board.flatMap((row, rowIndex) =>
    row.map((cell, colIndex) => ({
      cell,
      row: rowIndex,
      col: colIndex,
      isLastMove: room.state.lastMove?.row === rowIndex && room.state.lastMove?.col === colIndex,
    })),
  );

  const done = room.status === "finished";
  return (
    <BoardPage
      id="gobang"
      done={done}
      status={
        done
          ? room.winner
            ? room.winner + "棋获胜"
            : "平局"
          : room.status === "waiting"
            ? "等待加入"
            : room.state.current + "棋落子"
      }
      player={done ? "" : getPlayerName(room)}
      stats={[
        room.state.mode === "versus"
          ? "双人对战"
          : "人机对战 · " + (Object.values(room.players).find((p) => p.team === "白")?.nickname || "AI"),
        "已落 " + room.state.moveCount + " 子",
      ]}
      hint={
        done
          ? "发送 /再来一局 沿用上局设置"
          : room.status === "waiting"
            ? "发送 /加入五子棋 参与对局"
            : "/落子 8 8　·　先横后纵，坐标从 1 开始"
      }
    >
      <div
        style={{
          position: "relative",
          width: `${boardSize}px`,
          height: `${boardSize}px`,
          background:
            "repeating-linear-gradient(3deg,#be7c280e 0 2px,transparent 3px 9px),linear-gradient(120deg,#f8d99a,#e3af64)",
          boxShadow: "inset 0 0 0 5px #8b592b",
          boxSizing: "border-box",
        }}
      >
        {Array.from({ length: GOBANG_SIZE }).map((_, index) => (
          <React.Fragment key={index}>
            <div
              style={{
                ...axisLabelStyle,
                left: `${boardPadding + index * cellSize - 14}px`,
                top: "12px",
              }}
            >
              {axisLabels[index]}
            </div>
            <div
              style={{
                ...axisLabelStyle,
                left: `${boardPadding + index * cellSize - 14}px`,
                top: `${boardSize - 34}px`,
              }}
            >
              {axisLabels[index]}
            </div>
            <div
              style={{
                ...axisLabelStyle,
                left: "12px",
                top: `${boardPadding + index * cellSize - 11}px`,
              }}
            >
              {axisLabels[index]}
            </div>
            <div
              style={{
                ...axisLabelStyle,
                left: `${boardSize - 38}px`,
                top: `${boardPadding + index * cellSize - 11}px`,
              }}
            >
              {axisLabels[index]}
            </div>
            <div
              style={{
                position: "absolute",
                left: `${boardPadding}px`,
                top: `${boardPadding + index * cellSize}px`,
                width: `${boardSize - boardPadding * 2}px`,
                height: "2px",
                background: "#4f3320",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: `${boardPadding + index * cellSize}px`,
                top: `${boardPadding}px`,
                width: "2px",
                height: `${boardSize - boardPadding * 2}px`,
                background: "#4f3320",
              }}
            />
          </React.Fragment>
        ))}

        {cells.map(({ cell, row, col, isLastMove }) => {
          if (cell === "-") {
            return null;
          }

          return (
            <div
              key={`${row}-${col}`}
              style={{
                position: "absolute",
                left: `${boardPadding + col * cellSize - pieceSize / 2}px`,
                top: `${boardPadding + row * cellSize - pieceSize / 2}px`,
                width: `${pieceSize}px`,
                height: `${pieceSize}px`,
                borderRadius: "50%",
                boxSizing: "border-box",
                backgroundImage: `url(${cell === "X" ? black : white})`,
                backgroundSize: "cover",
                boxShadow: "0 3px 0 #4f33204d",
              }}
            >
              {isLastMove ? (
                <div
                  style={{
                    position: "absolute",
                    left: "12px",
                    top: "12px",
                    width: "8px",
                    height: "8px",
                    borderRadius: "50%",
                    background: cell === "X" ? "#f7e58a" : "#8d1d18",
                  }}
                />
              ) : null}
            </div>
          );
        })}
      </div>
    </BoardPage>
  );
}
