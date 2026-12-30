import { Banner, Page } from "../../../shared/components/Page.js";
import { getSokobanLevels } from "../domain/game.js";
import { visibleGrid } from "./map.js";
import React from "react";

// src/features/sokoban/presentation/levels.tsx
const levels = getSokobanLevels().map(visibleGrid);
const colors = [
	"#fff3d8",
	"#455579",
	"#11acbf",
	"#ef8c26",
	"#d83f36",
	"#299667",
	"#d83f36"
];
function Levels({ numbers, page, total, current }) {
	return /* @__PURE__ */ React.createElement(Page, { id: "sokoban" }, /* @__PURE__ */ React.createElement(Banner, {
		id: "sokoban",
		tag: "关卡选择",
		value: `第 ${page} / ${total} 页`,
		detail: `共 ${levels.length} 关`
	}), /* @__PURE__ */ React.createElement("main", null, /* @__PURE__ */ React.createElement("h2", { className: "bar" }, "选择关卡", /* @__PURE__ */ React.createElement("small", null, "切换关卡前会请你确认")), /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gridTemplateColumns: "repeat(2,1fr)",
		gap: 16
	} }, numbers.map((n) => {
		const grid = levels[n - 1];
		const size = Math.floor(Math.min(292 / grid[0].length, 146 / grid.length));
		return /* @__PURE__ */ React.createElement("section", {
			key: n,
			style: {
				background: current === n ? "#fff0c4" : "white",
				padding: 15,
				borderRadius: 20,
				border: current === n ? "3px solid #d07819" : "3px solid #f1e1ca"
			}
		}, /* @__PURE__ */ React.createElement("div", { style: {
			display: "flex",
			justifyContent: "space-between",
			fontWeight: 800,
			color: "#763719"
		} }, /* @__PURE__ */ React.createElement("span", null, "第 ", n, " 关", current === n ? " · 当前" : ""), /* @__PURE__ */ React.createElement("span", null, "/推箱子", n)), /* @__PURE__ */ React.createElement("div", { style: {
			display: "grid",
			placeItems: "center",
			height: 164
		} }, /* @__PURE__ */ React.createElement("div", { style: {
			display: "grid",
			gridTemplateColumns: `repeat(${grid[0].length},${size}px)`
		} }, grid.flat().map((cell, i) => /* @__PURE__ */ React.createElement("span", {
			key: i,
			style: {
				height: size,
				background: colors[cell],
				borderRadius: cell === 2 || cell === 4 ? size : 2,
				border: "0.5px solid #ffffff55"
			}
		})))));
	}))));
}

export { Levels as default };