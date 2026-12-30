import { sendCard } from "../../../infrastructure/platform/card.js";
import { renderBoard } from "../../../infrastructure/render/board.js";
import { playRows } from "../../../shared/buttons.js";
import Hand from "../presentation/hand.js";
import { endRound } from "../services/game.js";
import { gamePools } from "../../../services/game-pools.js";
import { gameSession } from "../../../services/game-session.js";
import { POINTS24_GAME } from "../domain/game.js";
import { bindSingleGameSession } from "../../../services/tool-session.js";
import { Text, useMessage } from "alemonjs";

// src/features/points24/handlers/answer.ts
const normalizeExpression = (expression) => {
	return expression.replace(/×/g, "*").replace(/÷/g, "/").replace(/﹢/g, "+").replace(/﹣/g, "-").replace(/\s+/g, "").toUpperCase();
};
const cardToNumber = (card) => {
	if (card === "A") return 1;
	if (card === "J") return 11;
	if (card === "Q") return 12;
	if (card === "K") return 13;
	return Number(card);
};
const readExpression = (event) => {
	const routeArgs = event.__route?.parsedArgs?.join(" ")?.trim();
	if (routeArgs) return routeArgs;
	return String(event.MessageText ?? "").replace(/^(?:[!！/#＃]\s*)?/, "").replace(/^(?:24点解|24点答题|24点答)\s*/i, "").trim();
};
var answer_default = async (event) => {
	const [message] = useMessage(event);
	const game = gamePools.getGame(event, POINTS24_GAME);
	if (!game) {
		await message.send(format(Text("当前没有进行中的24点游戏，请先发送“/开始24点”。")));
		return;
	}
	const rawExpression = readExpression(event);
	if (!rawExpression) {
		await message.send(format(Text("请输入表达式，例如 /24点解 3*3+3*5")));
		return;
	}
	const expression = normalizeExpression(rawExpression);
	if (!/^[\d+\-*/()A-Z]+$/.test(expression)) {
		await message.send(format(Text("表达式包含不允许的字符，请只使用数字、AJQK、括号和运算符。")));
		return;
	}
	const usedCards = expression.match(/\d+/g)?.map(Number) ?? [];
	const remainingCards = [...game.cards.map(cardToNumber)];
	for (const card of usedCards) {
		const index = remainingCards.indexOf(card);
		if (index === -1) {
			await message.send(format(Text(`你使用了未抽取的牌：${card}，请重新计算。`)));
			return;
		}
		remainingCards.splice(index, 1);
	}
	const evalExpression = expression.replace(/A/g, "1").replace(/J/g, "11").replace(/Q/g, "12").replace(/K/g, "13");
	let result;
	try {
		result = Function(`"use strict"; return (${evalExpression});`)();
	} catch {
		await message.send(format(Text("表达式有误，请检查后重新输入。")));
		return;
	}
	if (result === 24) {
		const time = ((Date.now() - game.startTime) / 1e3).toFixed(2);
		endRound(event);
		const caption = `恭喜你，计算正确！${expression} = 24\n游戏结束。使用时间：${time} 秒。`;
		await sendCard(event, await renderBoard(Hand, {
			game,
			answer: expression,
			time
		}, playRows("points24", "finished"), caption, caption));
		return;
	}
	gameSession.activate(event, POINTS24_GAME);
	bindSingleGameSession(event.guid, POINTS24_GAME, event);
	await message.send(format(Text(`计算结果是 ${result}，不等于24，请重新计算。`)));
};

export { answer_default as default };