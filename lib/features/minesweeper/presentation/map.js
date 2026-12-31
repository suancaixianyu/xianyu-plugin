import { Sprite } from "../../../shared/components/Artwork.js";
import _lvy_asset_10_default from "../../../_virtual/_lvy-asset_10.js";
import { BoardPage } from "../../../shared/components/Page.js";
import React from "react";

// src/features/minesweeper/presentation/map.tsx
const colors = [
	"",
	"#165cb5",
	"#08724e",
	"#c6372a",
	"#5439a4",
	"#94332d",
	"#027385",
	"#273455",
	"#556476"
];
function MinesweeperMap({ game }) {
	const size = Math.floor(750 / (game.col + 1));
	const axis = Array.from({ length: game.col }, (_, i) => i);
	const done = game.state !== "playing";
	const label = game.state === "lose" ? "踩到地雷" : game.state === "win" ? "排雷成功" : "剩余雷数 " + game.remain;
	return /* @__PURE__ */ React.createElement(BoardPage, {
		id: "minesweeper",
		done,
		status: label,
		player: `${game.time} 秒`,
		stats: [`${game.row} × ${game.col}　共 ${game.mine} 雷`, "已标记 " + (game.mine - game.remain)],
		hint: done ? "发送 /再来一局 沿用上局设置" : "/翻开 A0　·　/标记 B2　·　/取消标记 B2"
	}, /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gridTemplateColumns: `repeat(${game.col + 1},${size}px)`,
		gridAutoRows: size,
		background: "#153f5c",
		padding: 6,
		fontSize: Math.min(32, size * .64),
		fontWeight: 800,
		textAlign: "center",
		lineHeight: size + "px",
		color: "white"
	} }, /* @__PURE__ */ React.createElement("div", null), axis.map((i) => /* @__PURE__ */ React.createElement("div", { key: i }, i)), Array.from({ length: game.row }, (_, x) => /* @__PURE__ */ React.createElement(React.Fragment, { key: x }, /* @__PURE__ */ React.createElement("div", null, String.fromCharCode(65 + x)), axis.map((y) => {
		const cell = game.map[x + "-" + y];
		const open = cell.isOpen || game.state === "lose";
		const hit = open && cell.isMine && game.select.x === x && game.select.y === y;
		return /* @__PURE__ */ React.createElement("div", {
			key: y,
			style: {
				margin: 1,
				display: "grid",
				placeItems: "center",
				borderRadius: Math.min(size * .12, 8),
				background: hit ? "#fe7554" : open ? "#f1f9f7" : cell.isFlag ? "#ffdc7f" : "linear-gradient(#91dfeb,#50b5cf)",
				boxShadow: open ? "none" : "inset 0 -4px #174f7952, inset 0 3px #ffffff87",
				color: open ? cell.isMine ? "#183148" : colors[cell.value] : "#bc3424"
			}
		}, open && cell.isMine ? /* @__PURE__ */ React.createElement(Sprite, {
			name: "minesweeper",
			size: size - 5
		}) : open ? cell.value || "" : cell.isFlag ? /* @__PURE__ */ React.createElement("img", {
			src: _lvy_asset_10_default,
			width: size - 4,
			height: size - 4,
			alt: "旗"
		}) : null);
	})))));
}

export { MinesweeperMap as default };