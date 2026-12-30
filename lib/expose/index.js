import { XIANYU_GAME_PROTOCOL } from "./contracts.js";
import { getGameHubStatus } from "../services/game-agent.js";
import { moveGobangFromAgent, snapshotGobang } from "../features/gobang/services/agent.js";
import "../features/gobang/expose.js";
import { actMinesweeperFromTool, exitMinesweeperFromTool, snapshotMinesweeper, startMinesweeperFromTool } from "../features/minesweeper/expose.js";
import { points24Action, points24Exit, points24Snapshot, points24Start } from "../features/points24/expose.js";
import { sokobanAction, sokobanExit, sokobanSnapshot, sokobanStart } from "../features/sokoban/expose.js";
import { chineseChessAction, chineseChessExit, chineseChessSnapshot, chineseChessStart } from "../features/chinese-chess/expose.js";
import { animalChessAction, animalChessExit, animalChessSnapshot, animalChessStart } from "../features/animal-chess/expose.js";
import "./actions.js";
import { Expose } from "alemonjs";

// src/expose/index.ts
const xianyuGameExpose = Expose.create().provide({
	name: XIANYU_GAME_PROTOCOL,
	description: "咸鱼插件游戏服务：查询可用游戏，并提供各游戏的开始、操作、退出和快照接口。",
	actions: {
		status: {
			description: "检查咸鱼游戏插件是否可用，并返回可用游戏和当前 guid 的 AI 对手状态。",
			handler: (input = {}) => getGameHubStatus(input.guid)
		},
		gobangSnapshot: {
			description: "读取当前 guid 的五子棋结构化棋盘。",
			handler: (input = {}) => snapshotGobang(String(input.guid ?? "").trim())
		},
		gobangMove: {
			description: "在当前 AI 回合代白棋落子；需要系统分配的回合令牌。",
			handler: (input = {}) => moveGobangFromAgent(input)
		},
		minesweeperSnapshot: {
			description: "读取当前 guid 的扫雷可见棋盘；绝不返回雷区答案或隐藏格数字。",
			handler: (input = {}) => snapshotMinesweeper(String(input.guid ?? "").trim())
		},
		minesweeperStart: {
			description: "由 Aichat 在当前真实会话中选择难度并开始扫雷。",
			handler: (input = {}) => startMinesweeperFromTool(input)
		},
		minesweeperExit: {
			description: "由 Aichat 随时结束当前会话中的扫雷。",
			handler: (input = {}) => exitMinesweeperFromTool(input)
		},
		minesweeperAction: {
			description: "供 Aichat 工具按当前 guid 批量翻开、标记或取消标记扫雷格。",
			handler: (input = {}) => actMinesweeperFromTool(input)
		},
		points24Snapshot: {
			description: "读取当前24点牌面。",
			handler: (input = {}) => points24Snapshot(input)
		},
		points24Start: {
			description: "在当前玩家作用域开始24点。",
			handler: (input = {}) => points24Start(input)
		},
		points24Action: {
			description: "提交24点表达式。",
			handler: (input = {}) => points24Action(input)
		},
		points24Exit: {
			description: "结束当前24点游戏。",
			handler: (input = {}) => points24Exit(input)
		},
		sokobanSnapshot: {
			description: "读取当前推箱子关卡和棋盘。",
			handler: (input = {}) => sokobanSnapshot(input)
		},
		sokobanStart: {
			description: "开始指定推箱子关卡，level 从1开始。",
			handler: (input = {}) => sokobanStart(input)
		},
		sokobanAction: {
			description: "推箱子移动或撤回；移动方向使用 wasd。",
			handler: (input = {}) => sokobanAction(input)
		},
		sokobanExit: {
			description: "结束当前推箱子游戏。",
			handler: (input = {}) => sokobanExit(input)
		},
		chineseChessSnapshot: {
			description: "读取当前中国象棋棋盘。",
			handler: (input = {}) => chineseChessSnapshot(input)
		},
		chineseChessStart: {
			description: "发起或加入中国象棋对局。",
			handler: (input = {}) => chineseChessStart(input)
		},
		chineseChessAction: {
			description: "按坐标或棋谱移动中国象棋棋子。",
			handler: (input = {}) => chineseChessAction(input)
		},
		chineseChessExit: {
			description: "由参与者结束当前中国象棋对局。",
			handler: (input = {}) => chineseChessExit(input)
		},
		animalChessSnapshot: {
			description: "读取当前斗兽棋棋盘。",
			handler: (input = {}) => animalChessSnapshot(input)
		},
		animalChessStart: {
			description: "发起或加入斗兽棋对局。",
			handler: (input = {}) => animalChessStart(input)
		},
		animalChessAction: {
			description: "按 A0 B0 格式移动斗兽棋棋子。",
			handler: (input = {}) => animalChessAction(input)
		},
		animalChessExit: {
			description: "由参与者结束当前斗兽棋对局。",
			handler: (input = {}) => animalChessExit(input)
		}
	}
});

export { xianyuGameExpose };