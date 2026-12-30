// src/shared/games.ts
const games = {
	minesweeper: {
		name: "扫雷",
		tag: "单人推理",
		color: "#126d9a",
		shade: "#134266",
		tint: "#d8f4ff",
		intro: "找出藏在海底的雷",
		start: "扫雷"
	},
	points24: {
		name: "24点",
		tag: "速算挑战",
		color: "#7959b9",
		shade: "#493276",
		tint: "#efe6ff",
		intro: "四张牌，算出 24",
		start: "开始24点"
	},
	sokoban: {
		name: "推箱子",
		tag: "关卡解谜",
		color: "#b15b25",
		shade: "#723c27",
		tint: "#ffe8bf",
		intro: "把货箱送到目标点",
		start: "推箱子"
	},
	gobang: {
		name: "五子棋",
		tag: "人机 · 双人",
		color: "#286c7a",
		shade: "#143c55",
		tint: "#d4f3f2",
		intro: "横竖斜，五子连珠",
		start: "五子棋"
	},
	"chinese-chess": {
		name: "中国象棋",
		tag: "双人对弈",
		color: "#bd493e",
		shade: "#802a37",
		tint: "#ffdfcf",
		intro: "楚河汉界，排兵布阵",
		start: "发起象棋"
	},
	"animal-chess": {
		name: "斗兽棋",
		tag: "双人对战",
		color: "#25855d",
		shade: "#165349",
		tint: "#dcf6cb",
		intro: "穿过丛林，攻入兽穴",
		start: "发起斗兽棋"
	}
};
const gameIds = Object.keys(games);

export { gameIds, games };