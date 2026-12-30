// src/expose/contracts.ts
const XIANYU_GAME_PROTOCOL = "xianyu-game-v1";
const XIANYU_GAME_AGENT_PROTOCOL = "xianyu-game-agent-v1";
const availableGames = [
	{
		id: "minesweeper",
		name: "扫雷",
		type: "single"
	},
	{
		id: "points24",
		name: "24点",
		type: "single"
	},
	{
		id: "sokoban",
		name: "推箱子",
		type: "single"
	},
	{
		id: "gobang",
		name: "五子棋",
		type: "board",
		supportsAIOpponent: true
	},
	{
		id: "chinese-chess",
		name: "中国象棋",
		type: "board"
	},
	{
		id: "animal-chess",
		name: "斗兽棋",
		type: "board"
	}
];

export { XIANYU_GAME_AGENT_PROTOCOL, XIANYU_GAME_PROTOCOL, availableGames };