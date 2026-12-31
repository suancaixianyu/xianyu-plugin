import _lvy_asset_9_default from "../../../_virtual/_lvy-asset_9.js";
import _lvy_asset_10_default from "../../../_virtual/_lvy-asset_10.js";
import _lvy_asset_8_default from "../../../_virtual/_lvy-asset_8.js";
import _lvy_asset_7_default from "../../../_virtual/_lvy-asset_7.js";
import { BoardPage } from "../../../shared/components/Page.js";
import React from "react";

// src/features/points24/presentation/hand.tsx
const suits = [
	_lvy_asset_9_default,
	_lvy_asset_10_default,
	_lvy_asset_8_default,
	_lvy_asset_7_default
];
function Hand({ game, answer, time }) {
	return /* @__PURE__ */ React.createElement(BoardPage, {
		id: "points24",
		status: answer ? "答对了！" : "目标 24",
		player: answer ? time + " 秒" : "加减乘除 · 括号",
		done: !!answer,
		stats: ["本局手牌", "A = 1　J = 11　Q = 12　K = 13"],
		hint: answer ? answer + " = 24" : "四张牌各用一次　·　示例 /解 (8-2)*(3+1)"
	}, /* @__PURE__ */ React.createElement("div", { style: {
		width: 748,
		padding: "40px 22px",
		display: "flex",
		justifyContent: "space-around",
		background: "radial-gradient(ellipse at 50% 10%,#956bd5,#462879)"
	} }, game.cards.map((card, i) => /* @__PURE__ */ React.createElement("div", {
		key: i,
		style: {
			width: 155,
			height: 219,
			position: "relative",
			background: "#fffcf4",
			borderRadius: 16,
			boxShadow: "0 8px 0 #271c52, inset 0 0 0 5px #e9d2ac",
			color: i % 2 ? "#203658" : "#ce4843",
			transform: `rotate(${(i - 1.5) * 3}deg)`,
			display: "grid",
			placeItems: "center"
		}
	}, /* @__PURE__ */ React.createElement("img", {
		src: suits[i],
		alt: "",
		width: 41,
		style: {
			position: "absolute",
			top: 10,
			left: 10
		}
	}), /* @__PURE__ */ React.createElement("b", { style: { fontSize: 83 } }, card), /* @__PURE__ */ React.createElement("img", {
		src: suits[i],
		alt: "",
		width: 41,
		style: {
			position: "absolute",
			bottom: 10,
			right: 10,
			transform: "rotate(180deg)"
		}
	})))));
}

export { Hand as default };