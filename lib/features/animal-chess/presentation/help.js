import GameHelp from "../../../shared/components/game-help.js";
import React from "react";

// src/features/animal-chess/presentation/help.tsx
function AnimalChessHelp() {
	return /* @__PURE__ */ React.createElement(GameHelp, {
		id: "animal-chess",
		badge: "双人棋局",
		subtitle: "两人轮流移动动物，攻入对方兽穴即可获胜。",
		commands: [
			{
				name: "发起对局",
				desc: "创建斗兽棋房间，默认红方先手。",
				use: "/发起斗兽棋"
			},
			{
				name: "加入对局",
				desc: "加入等待中的房间，通常作为蓝方。",
				use: "/加入斗兽棋"
			},
			{
				name: "指定阵营",
				desc: "按需要加入红方或蓝方。",
				use: "/加入斗兽棋蓝"
			},
			{
				name: "移动棋子",
				desc: "先写起点，再写终点。行 A–I，列 0–6。",
				use: "/移动 A0 B0"
			},
			{
				name: "局内短移",
				desc: "游戏激活后可直接发送连续坐标。",
				use: "/A0B0"
			},
			{
				name: "结束游戏",
				desc: "认输并结束当前斗兽棋对局。",
				use: "/结束斗兽棋"
			}
		],
		flow: [
			"先由一名玩家发起房间。",
			"第二位玩家加入后开始轮流行动。",
			"按棋子强弱、河道和陷阱规则吃子取胜。"
		],
		tips: [
			"坐标使用字母行加数字列，例如 A0。",
			"也可用别名，如 /发起动物棋。",
			"只有轮到自己的阵营时才能移动。"
		]
	});
}

export { AnimalChessHelp as default };