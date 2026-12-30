import { gamePools } from "../../services/game-pools.js";
import { gameSession } from "../../services/game-session.js";
import { timeDiff } from "../../shared/time.js";
import { MINESWEEPER_GAME, createMinesweeperGame, markMinesweeperCells, openMinesweeperCells, snapshotVisibleMinesweeper } from "./domain/game.js";
import { bindMinesweeperSession, getMinesweeperGame, resolveActiveMinesweeperSession, resolveMinesweeperSession, sessionKeyOf, unbindMinesweeperSession } from "./services/session.js";

// src/features/minesweeper/expose.ts
const minesweeperLevels = /* @__PURE__ */ new Set([
	"简单",
	"中等",
	"困难"
]);
const snapshotMinesweeper = (guid) => {
	const game = getMinesweeperGame(guid);
	return game ? snapshotVisibleMinesweeper(game, guid) : null;
};
const renderMinesweeperMedia = async (game, summary, final = false) => {
	try {
		const [{ renderComponentIsHtmlToBuffer }, { default: GameMap }] = await Promise.all([import("jsxp"), import("./presentation/map.js")]);
		const image = await renderComponentIsHtmlToBuffer(GameMap, { game });
		return {
			summary: typeof image === "boolean" ? `${summary}\n棋盘图片渲染失败。` : summary,
			image: typeof image === "boolean" ? void 0 : image,
			final
		};
	} catch (error) {
		console.warn("[xianyu-game] 渲染扫雷 AI 操作棋盘失败", error);
		return {
			summary: `${summary}\n棋盘图片渲染失败。`,
			final
		};
	}
};
const startMinesweeperFromTool = async (input) => {
	const guid = String(input.guid ?? "").trim();
	if (!guid) return {
		ok: false,
		error: "当前会话缺少 guid"
	};
	const difficulty = input.difficulty ?? "简单";
	if (!minesweeperLevels.has(difficulty)) return {
		ok: false,
		error: "扫雷难度仅支持：简单、中等、困难"
	};
	const resolved = resolveMinesweeperSession(guid, input.session);
	if ("error" in resolved) return {
		ok: false,
		error: resolved.error
	};
	const { event } = resolved;
	const scopeKey = gamePools.getScopeKey(event);
	const current = gamePools.getGame(event, MINESWEEPER_GAME);
	if (current?.state === "playing") return {
		ok: true,
		started: false,
		alreadyRunning: true,
		scopeKey,
		snapshot: snapshotVisibleMinesweeper(current, guid),
		hint: "当前会话已有进行中的扫雷，已直接返回该棋盘，不会重开；请按快照继续操作。"
	};
	const active = resolveActiveMinesweeperSession(guid, event);
	if ("game" in active && sessionKeyOf(active.event) !== sessionKeyOf(event)) return {
		ok: false,
		error: "当前会话已有其他成员正在进行的扫雷对局，不能抢占或重置。请先由该成员结束对局，或用 minesweeper_exit 结束当前对局后再开始。"
	};
	if (current) gamePools.removeGame(event, MINESWEEPER_GAME);
	const game = createMinesweeperGame(difficulty);
	gamePools.saveGame(event, MINESWEEPER_GAME, game);
	bindMinesweeperSession(guid, event);
	gameSession.activate(event, MINESWEEPER_GAME);
	const summary = `已开始${difficulty}扫雷：${game.row}×${game.col}，共 ${game.mine} 雷。`;
	return {
		ok: true,
		started: true,
		difficulty,
		scopeKey,
		snapshot: snapshotVisibleMinesweeper(game, guid),
		progressMedia: await renderMinesweeperMedia(game, summary)
	};
};
const exitMinesweeperFromTool = (input) => {
	const guid = String(input.guid ?? "").trim();
	if (!guid) return {
		ok: false,
		error: "当前会话缺少 guid"
	};
	const resolved = resolveMinesweeperSession(guid, input.session);
	if ("error" in resolved) return {
		ok: false,
		error: resolved.error
	};
	const active = resolveActiveMinesweeperSession(guid, resolved.event);
	const event = "event" in active ? active.event : resolved.event;
	const existed = Boolean(gamePools.getGame(event, MINESWEEPER_GAME));
	if (existed) gamePools.removeGame(event, MINESWEEPER_GAME);
	gameSession.deactivate(event, MINESWEEPER_GAME);
	unbindMinesweeperSession(guid, event);
	return {
		ok: true,
		ended: existed
	};
};
const renderMinesweeperProgress = async (game, operation, changedCells, progress) => {
	try {
		const coordinateText = changedCells.join("、");
		const actionText = operation === "open" ? `翻开 ${coordinateText}` : operation === "mark" ? `标记 ${coordinateText}` : `取消标记 ${coordinateText}`;
		const resultText = progress.status === "win" ? "扫雷成功" : progress.status === "lose" ? "踩雷，游戏结束" : "游戏继续";
		const summary = `${actionText}；累计翻开 ${progress.openedCount}/${progress.totalCells} 格，已标记 ${progress.flagCount}/${progress.mineCount}，${resultText}。`;
		return renderMinesweeperMedia(game, summary, progress.status !== "playing");
	} catch (error) {
		console.warn("[xianyu-game] 渲染扫雷 AI 操作棋盘失败", error);
		return;
	}
};
const actMinesweeperFromTool = async (input) => {
	const guid = String(input.guid ?? "").trim();
	if (!guid) return {
		ok: false,
		error: "当前会话缺少 guid"
	};
	const resolved = resolveMinesweeperSession(guid, input.session);
	if ("error" in resolved) return {
		ok: false,
		error: resolved.error
	};
	const active = resolveActiveMinesweeperSession(guid, resolved.event);
	if ("error" in active) return {
		ok: false,
		error: active.error
	};
	const { event, game } = active;
	const cells = Array.isArray(input.cells) ? input.cells.map(String).slice(0, 100) : [];
	if (cells.length === 0) return {
		ok: false,
		error: "至少需要一个扫雷坐标"
	};
	const beforeCells = Object.values(game.map);
	const beforeOpened = beforeCells.filter((cell) => cell.isOpen).length;
	const beforeFlags = beforeCells.filter((cell) => cell.isFlag).length;
	const operation = input.operation;
	const changed = operation === "open" ? openMinesweeperCells(game, cells) : operation === "mark" || operation === "unmark" ? markMinesweeperCells(game, cells, operation === "mark") : [];
	if (!operation || changed.length === 0) return {
		ok: false,
		error: operation ? "坐标无效、状态未变化或格子不可操作" : "扫雷操作无效",
		snapshot: snapshotVisibleMinesweeper(game, guid)
	};
	game.time = timeDiff(game.startTime, Date.now());
	gamePools.saveGame(event, MINESWEEPER_GAME, game);
	if (game.state === "playing") gameSession.activate(event, MINESWEEPER_GAME);
	else gameSession.deactivate(event, MINESWEEPER_GAME);
	const afterCells = Object.values(game.map);
	const openedCount = afterCells.filter((cell) => cell.isOpen).length;
	const flagCount = afterCells.filter((cell) => cell.isFlag).length;
	const progress = {
		openedDelta: openedCount - beforeOpened,
		flagDelta: flagCount - beforeFlags,
		openedCount,
		totalCells: afterCells.length,
		flagCount,
		mineCount: game.mine,
		status: game.state
	};
	const progressMedia = await renderMinesweeperProgress(game, operation, changed, progress);
	return {
		ok: true,
		changed,
		progress,
		snapshot: snapshotVisibleMinesweeper(game, guid),
		progressMedia
	};
};

export { actMinesweeperFromTool, exitMinesweeperFromTool, snapshotMinesweeper, startMinesweeperFromTool };