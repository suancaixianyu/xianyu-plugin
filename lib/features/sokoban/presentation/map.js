import { BoardPage } from "../../../shared/components/Page.js";
import { Sprite } from "../../../shared/components/Artwork.js";
import { findSokobanPlayer, getCurrentSokobanMap, sokobanLevelCount } from "../domain/game.js";
import React from "react";

// src/features/sokoban/presentation/map.tsx
function visibleGrid(map) {
	const player = findSokobanPlayer(map);
	if (!player) return map;
	const queue = [player];
	const seen = /* @__PURE__ */ new Set();
	const rows = [], cols = [];
	for (const [x, row] of map.entries()) for (const [y, value] of row.entries()) if (value) {
		rows.push(x);
		cols.push(y);
	}
	for (const { x, y } of queue) {
		const key = x * map[0].length + y;
		if (seen.has(key) || map[x]?.[y] === void 0 || map[x][y] === 1) continue;
		seen.add(key);
		rows.push(x);
		cols.push(y);
		queue.push({
			x: x + 1,
			y
		}, {
			x: x - 1,
			y
		}, {
			x,
			y: y + 1
		}, {
			x,
			y: y - 1
		});
	}
	return map.slice(Math.min(...rows), Math.max(...rows) + 1).map((row) => row.slice(Math.min(...cols), Math.max(...cols) + 1));
}
function SokobanMap({ game }) {
	const map = visibleGrid(getCurrentSokobanMap(game));
	const cells = map.flat();
	const size = Math.floor(736 / Math.max(map.length, map[0].length));
	const done = game.status === "win";
	return /* @__PURE__ */ React.createElement(BoardPage, {
		id: "sokoban",
		status: done ? "全部通关" : `第 ${game.levelIndex + 1} / ${sokobanLevelCount} 关`,
		done,
		stats: ["已归位 " + cells.filter((n) => n === 5).length + " / " + cells.filter((n) => n === 3 || n === 5).length, game.moveCount + " 步"],
		hint: done ? "发送 /推箱子关卡列表 选择关卡" : "/w 上　/a 左　/s 下　/d 右　·　可连续移动"
	}, /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gridTemplateColumns: `repeat(${map[0].length}, ${size}px)`,
		gridAutoRows: size,
		background: "#dac69e",
		border: "6px solid #784e3b"
	} }, cells.map((n, i) => {
		const wall = n === 1, box = n === 3 || n === 5, on = n === 5 || n === 6;
		return /* @__PURE__ */ React.createElement("div", {
			key: i,
			style: {
				display: "grid",
				placeItems: "center",
				position: "relative",
				background: wall ? "#344364" : on ? "#80edac" : "#f6e7c6",
				boxShadow: on ? "inset 0 0 0 3px #12805e" : "inset 0 0 0 1px #523b2522"
			}
		}, wall ? /* @__PURE__ */ React.createElement(Sprite, {
			name: "wall",
			size
		}) : box ? /* @__PURE__ */ React.createElement(Sprite, {
			name: "sokoban",
			size: size - (on ? 9 : 2)
		}) : n === 4 || n === 6 ? /* @__PURE__ */ React.createElement(Sprite, {
			name: "fish",
			size: size - 4
		}) : n === 2 ? /* @__PURE__ */ React.createElement(Sprite, {
			name: "target",
			size: Math.round(size * .66)
		}) : null, n === 5 && /* @__PURE__ */ React.createElement("b", { style: {
			position: "absolute",
			right: 1,
			bottom: 1,
			borderRadius: "50%",
			color: "white",
			background: "#08764c",
			fontSize: size * .4,
			lineHeight: 1,
			padding: 3
		} }, "✓"));
	})));
}

export { SokobanMap as default, visibleGrid };