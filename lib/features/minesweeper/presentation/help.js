import GameHelp from "../../../shared/components/game-help.js";
import React from "react";

// src/features/minesweeper/presentation/help.tsx
function MinesweeperHelp() {
	return /* @__PURE__ */ React.createElement(GameHelp, {
		id: "minesweeper",
		badge: "单人推理",
		subtitle: "翻开安全格，用旗子标记地雷。坐标从 A0 开始。",
		commands: [
			{
				name: "开始游戏",
				desc: "用默认简单难度开启一局扫雷。",
				use: "/扫雷"
			},
			{
				name: "选择难度",
				desc: "可选简单、中等、困难，适合不同棋盘规模。",
				use: "/扫雷难度 困难"
			},
			{
				name: "翻开格子",
				desc: "翻开一个或多个坐标，不区分大小写。",
				use: "/翻开 A1 B2"
			},
			{
				name: "标记地雷",
				desc: "给疑似地雷格做旗标，剩余雷数会同步刷新。",
				use: "/标记 C3"
			},
			{
				name: "取消标记",
				desc: "移除已标记的旗标，可一次处理多个坐标。",
				use: "/取消标记 C3"
			},
			{
				name: "结束游戏",
				desc: "主动结束当前扫雷局并释放会话。",
				use: "/结束扫雷"
			}
		],
		flow: [
			"发送 /扫雷 或指定难度开始。",
			"根据棋盘坐标翻开安全格。",
			"用标记管理可疑地雷，完成全部安全格获胜。"
		],
		tips: [
			"开局后可用 /翻开 A1 操作。",
			"坐标格式为字母加数字，例如 A1。",
			"推荐以 / 开头，兼容 #、! 和原有裸指令。"
		]
	});
}

export { MinesweeperHelp as default };