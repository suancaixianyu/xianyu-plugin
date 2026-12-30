import { sendCard } from "../../../infrastructure/platform/card.js";
import { renderBoard } from "../../../infrastructure/render/board.js";
import { playRows } from "../../../shared/buttons.js";
import Hand from "../presentation/hand.js";
import { gameSession } from "../../../services/game-session.js";
import { POINTS24_GAME } from "../domain/game.js";
import { startRound } from "../services/game.js";

// src/features/points24/handlers/start.ts
var start_default = async (event) => {
	const { started, game } = startRound(event);
	if (!started) gameSession.activate(event, POINTS24_GAME);
	const caption = started ? `24点游戏开始！你抽取的牌是：\n${game.title}\n请使用“/24点解 表达式”作答，开始后也可以直接发送“/解 表达式”。` : `当前已有24点游戏进行中，抽取的牌是：${game.title}`;
	await sendCard(event, await renderBoard(Hand, { game }, playRows("points24", "playing"), caption, caption));
};

export { start_default as default };