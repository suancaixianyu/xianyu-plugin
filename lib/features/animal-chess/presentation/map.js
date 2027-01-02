import { Sprite } from "../../../shared/components/Artwork.js";
import { BoardPage } from "../../../shared/components/Page.js";
import { ANIMAL_CHESS_COLS, ANIMAL_CHESS_ROWS, formatAnimalChessPoint } from "../domain/game.js";
import React from "react";

// src/features/animal-chess/presentation/map.tsx
const cellSize = 94;
const axisSize = 42;
const boardWidth = 84 + cellSize * 7;
const boardHeight = 84 + cellSize * 9;
const terrainColors = {
	空: "#c8e5a4",
	河: "#78cbea",
	井: "#f3bd6a",
	穴: "#ce914d"
};
const teamColors = {
	红: "#b91c1c",
	蓝: "#2563eb"
};
const getCellLabel = (cell) => {
	if (cell.terrain === "河") return "河";
	if (cell.terrain === "井") return "陷";
	return "";
};
const getCurrentPlayerName = (room) => Object.values(room.players).find((player) => player.team === room.state.current)?.nickname ?? "";
function AnimalChessMap({ room }) {
	const cells = room.state.board.flatMap((row, rowIndex) => row.map((cell, colIndex) => ({
		cell,
		row: rowIndex,
		col: colIndex,
		key: formatAnimalChessPoint({
			row: rowIndex,
			col: colIndex
		}),
		isLastMove: room.state.lastMove?.from.row === rowIndex && room.state.lastMove?.from.col === colIndex || room.state.lastMove?.to.row === rowIndex && room.state.lastMove?.to.col === colIndex
	})));
	const done = room.status === "finished";
	return /* @__PURE__ */ React.createElement(BoardPage, {
		id: "animal-chess",
		done,
		status: done ? (room.winner || "") + "队获胜" : room.status === "waiting" ? "等待加入" : room.state.current + "队行动",
		player: done ? "" : getCurrentPlayerName(room),
		stats: ["红队  vs  蓝队", "已走 " + room.state.moveCount + " 步"],
		hint: done ? "发送 /再来一局 沿用上局设置" : room.status === "waiting" ? "发送 /加入斗兽棋 参与对局" : "/移动 A0 B0　·　行 A–I，列 0–6"
	}, /* @__PURE__ */ React.createElement("div", { style: {
		position: "relative",
		width: `${boardWidth}px`,
		height: `${boardHeight}px`,
		background: "#a4cc8a",
		border: "6px solid #2c674e",
		boxSizing: "border-box"
	} }, Array.from({ length: 9 }).map((_, row) => /* @__PURE__ */ React.createElement("div", {
		key: `row-${row}`,
		style: {
			position: "absolute",
			left: "4px",
			top: `${axisSize + row * cellSize + 29}px`,
			width: `34px`,
			textAlign: "center",
			fontSize: "20px",
			fontWeight: 800
		}
	}, String.fromCharCode(65 + row))), Array.from({ length: 7 }).map((_, col) => /* @__PURE__ */ React.createElement("div", {
		key: `col-${col}`,
		style: {
			position: "absolute",
			left: `${axisSize + col * cellSize + 29}px`,
			top: "10px",
			width: "28px",
			textAlign: "center",
			fontSize: "20px",
			fontWeight: 800
		}
	}, col)), cells.map(({ cell, row, col, key, isLastMove }) => /* @__PURE__ */ React.createElement("div", {
		key,
		style: {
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
			justifyContent: "center"
		}
	}, /* @__PURE__ */ React.createElement("div", { style: {
		position: "absolute",
		left: "4px",
		top: "3px",
		fontSize: "13px",
		fontWeight: 700,
		color: "rgba(49,35,18,0.72)"
	} }, key), isLastMove ? /* @__PURE__ */ React.createElement("div", { style: {
		position: "absolute",
		inset: "5px",
		border: "4px solid #f7e26b",
		boxSizing: "border-box"
	} }) : null, cell.piece !== "空" && cell.owner !== "0" ? /* @__PURE__ */ React.createElement("div", { style: {
		position: "relative",
		top: 4,
		borderRadius: "50%",
		background: "#fff7dd",
		border: `4px solid ${teamColors[cell.owner]}`,
		padding: 2
	} }, /* @__PURE__ */ React.createElement(Sprite, {
		name: cell.piece,
		size: 58
	}), /* @__PURE__ */ React.createElement("b", { style: {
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
		boxShadow: "0 0 0 2px #fff7dd"
	} }, cell.piece)) : cell.terrain === "穴" ? /* @__PURE__ */ React.createElement(Sprite, {
		name: "穴",
		size: 64
	}) : /* @__PURE__ */ React.createElement("b", { style: { color: cell.terrain === "河" ? "#246d91" : "#914920" } }, getCellLabel(cell))))));
}

export { AnimalChessMap as default };