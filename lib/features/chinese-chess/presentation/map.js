import { BoardPage } from "../../../shared/components/Page.js";
import { CHINESE_CHESS_COLS, CHINESE_CHESS_ROWS, formatChineseChessMoveIntent, pointKey } from "../domain/state.js";
import _lvy_asset_3_default from "../../../_virtual/_lvy-asset_3.js";
import React from "react";

// src/features/chinese-chess/presentation/map.tsx
const labels = {
	红: {
		車: "車",
		馬: "馬",
		象: "相",
		士: "仕",
		将: "帅",
		炮: "炮",
		兵: "兵"
	},
	黑: {
		車: "車",
		馬: "馬",
		象: "象",
		士: "士",
		将: "将",
		炮: "炮",
		兵: "卒"
	}
};
const pitch = 78;
const margin = 68;
const rows = Array.from({ length: 10 }, (_, i) => i);
const cols = Array.from({ length: 9 }, (_, i) => i);
const width = pitch * (cols.length - 1);
const height = pitch * (rows.length - 1);
const boardWidth = width + 136;
const boardHeight = height + 136;
const getPlayerName = (room) => {
	return Object.values(room.players).find((player) => player.team === room.state.current)?.nickname ?? "";
};
function ChessBoard({ room, viewTeam }) {
	const files = viewTeam === "红" ? [...cols].reverse() : cols;
	const ranks = viewTeam === "红" ? [...rows].reverse() : rows;
	const { board, ownership, lastMove } = room.state;
	const from = lastMove && pointKey(lastMove.from);
	const to = lastMove && pointKey(lastMove.to);
	return /* @__PURE__ */ React.createElement("div", { style: {
		position: "relative",
		width: boardWidth,
		height: boardHeight,
		background: "#ffdc93"
	} }, /* @__PURE__ */ React.createElement("div", { style: {
		position: "absolute",
		left: margin,
		top: 380,
		width,
		height: pitch,
		backgroundImage: `url(${_lvy_asset_3_default})`,
		backgroundSize: "100% auto",
		backgroundPosition: "center -245px"
	} }), /* @__PURE__ */ React.createElement("svg", {
		width: boardWidth,
		height: boardHeight,
		style: { position: "relative" },
		textAnchor: "middle",
		dominantBaseline: "central",
		fontWeight: 900
	}, /* @__PURE__ */ React.createElement("rect", {
		x: "4",
		y: "4",
		width: boardWidth - 8,
		height: boardHeight - 8,
		rx: "14",
		fill: "none",
		stroke: "#482c40",
		strokeWidth: "8"
	}), /* @__PURE__ */ React.createElement("rect", {
		x: "11",
		y: "11",
		width: boardWidth - 22,
		height: boardHeight - 22,
		rx: "9",
		fill: "none",
		stroke: "#ea9247",
		strokeWidth: "4"
	}), /* @__PURE__ */ React.createElement("g", { transform: `translate(${margin} ${margin})` }, /* @__PURE__ */ React.createElement("g", {
		fill: "none",
		stroke: "#945036",
		strokeWidth: "2.6"
	}, rows.map((i) => /* @__PURE__ */ React.createElement("path", {
		key: i,
		d: `M0 ${i * pitch}h${width}`
	})), cols.map((i) => /* @__PURE__ */ React.createElement("path", {
		key: i,
		d: `M${i * pitch} 0v312m0 ${pitch}v312`
	})), /* @__PURE__ */ React.createElement("rect", {
		width,
		height,
		strokeWidth: "4"
	}), [0, 7].map((i) => /* @__PURE__ */ React.createElement("path", {
		key: i,
		transform: `translate(234 ${i * pitch})`,
		d: "M0 0L156 156M156 0L0 156"
	})), [
		2,
		3,
		6,
		7
	].map((r) => (r === 2 || r === 7 ? [1, 7] : [
		0,
		2,
		4,
		6,
		8
	]).map((c) => /* @__PURE__ */ React.createElement("g", {
		key: r + "-" + c,
		transform: `translate(${c * pitch} ${r * pitch})`
	}, c > 0 && /* @__PURE__ */ React.createElement("path", { d: "M-15 -6h9v-9M-15 6h9v9" }), c < 8 && /* @__PURE__ */ React.createElement("path", { d: "M15 -6h-9v-9M15 6h-9v9" }))))), /* @__PURE__ */ React.createElement("g", {
		fontSize: "23",
		fill: "#683645"
	}, files.map((col, i) => /* @__PURE__ */ React.createElement("g", {
		key: col,
		transform: `translate(${i * pitch} 0)`
	}, /* @__PURE__ */ React.createElement("text", { y: "-45" }, col + 1), /* @__PURE__ */ React.createElement("text", { y: height + 45 }, col + 1))), ranks.map((row, i) => /* @__PURE__ */ React.createElement("g", {
		key: row,
		transform: `translate(0 ${i * pitch})`
	}, /* @__PURE__ */ React.createElement("text", { x: "-45" }, String.fromCharCode(65 + row)), /* @__PURE__ */ React.createElement("text", { x: width + 45 }, String.fromCharCode(65 + row))))), /* @__PURE__ */ React.createElement("g", {
		fontSize: "32",
		fill: "#123e57",
		stroke: "#fff6ce",
		strokeWidth: "5",
		paintOrder: "stroke",
		letterSpacing: "10"
	}, /* @__PURE__ */ React.createElement("text", {
		x: width / 4,
		y: height / 2
	}, "楚河"), /* @__PURE__ */ React.createElement("text", {
		x: 3 * width / 4,
		y: height / 2
	}, "汉界")), ranks.map((row, y) => files.map((col, x) => {
		const key = pointKey({
			row,
			col
		});
		const piece = board[key], team = ownership[key];
		const ink = team === "红" ? "#ce2929" : "#182941";
		if (key !== from && (piece === "空" || team === "0")) return null;
		return /* @__PURE__ */ React.createElement("g", {
			key,
			transform: `translate(${x * pitch} ${y * pitch})`
		}, key === from && /* @__PURE__ */ React.createElement("circle", {
			r: "15",
			fill: "#fff8dd",
			stroke: "#087e84",
			strokeWidth: "6",
			strokeDasharray: "8 4"
		}), key === to && /* @__PURE__ */ React.createElement("rect", {
			x: "-36",
			y: "-36",
			width: "72",
			height: "72",
			rx: "15",
			fill: "#88ffe1",
			stroke: "#047976",
			strokeWidth: "4"
		}), piece !== "空" && team !== "0" && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("circle", {
			cy: "3",
			r: "31",
			fill: "#e59144",
			stroke: "#301e36",
			strokeWidth: "3"
		}), /* @__PURE__ */ React.createElement("circle", {
			cy: "-2",
			r: "31",
			fill: "#ffecb7",
			stroke: "#301e36",
			strokeWidth: "3"
		}), /* @__PURE__ */ React.createElement("path", {
			d: "M-28 -2A28 28 0 0 1 28 -2Q0 -14 -28 -2",
			fill: "#fff9dc"
		}), /* @__PURE__ */ React.createElement("circle", {
			cy: "-2",
			r: "26",
			fill: "none",
			stroke: ink,
			strokeWidth: "2.5"
		}), /* @__PURE__ */ React.createElement("text", {
			y: "-2",
			fontSize: "36",
			fill: ink,
			stroke: ink,
			strokeWidth: ".6"
		}, labels[team][piece])));
	})))));
}
function ChineseChessMap({ room, viewTeam = room.state.current }) {
	const lastMoveText = room.state.lastMove ? `${room.state.lastMove.input.raw}（${formatChineseChessMoveIntent(room.state.lastMove)}）` : "暂无";
	const done = room.status === "finished";
	return /* @__PURE__ */ React.createElement(BoardPage, {
		id: "chinese-chess",
		done,
		status: room.undoRequest ? "等待悔棋确认" : done ? (room.winner || "") + "方获胜" : room.status === "waiting" ? "等待加入" : room.state.current + "方行棋",
		player: done ? "" : getPlayerName(room),
		stats: ["上一步　" + lastMoveText, viewTeam + "方视角"],
		hint: done ? "发送 /再来一局 沿用上局设置" : room.status === "waiting" ? "发送 /加入中国象棋 参与对局" : "/移子 D1 E1　·　也可发送棋谱，例如 /兵一进一"
	}, /* @__PURE__ */ React.createElement(ChessBoard, {
		room,
		viewTeam
	}));
}

export { ChineseChessMap as default };