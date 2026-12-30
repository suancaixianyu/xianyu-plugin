import { sendCard, sendText } from "../infrastructure/platform/card.js";
import { renderBoard } from "../infrastructure/render/board.js";
import { gamePools } from "../services/game-pools.js";
import { gameSession } from "../services/game-session.js";
import { boardRooms } from "../services/game-room.js";
import { lastRound } from "../services/round-history.js";
import { consumeConfirmation, requestConfirmation } from "../services/confirmation.js";
import { gameIds, games } from "../shared/games.js";
import { home, menuRows, playRows } from "../shared/buttons.js";
import { timeDiff } from "../shared/time.js";
import { renderGobangMessage } from "../features/gobang/handlers/shared.js";
import { renderChineseChessMessage } from "../features/chinese-chess/handlers/shared.js";
import { renderAnimalChessMessage } from "../features/animal-chess/handlers/shared.js";
import { renderSokobanMessage } from "../features/sokoban/handlers/shared.js";
import { sendMineBoard } from "../features/minesweeper/handlers/shared.js";
import Hand from "../features/points24/presentation/hand.js";
import { startMine } from "../features/minesweeper/handlers/start.js";
import start_default from "../features/points24/handlers/start.js";
import { openLevel } from "../features/sokoban/handlers/start.js";
import start_default$1 from "../features/gobang/handlers/start.js";
import join_default from "../features/gobang/handlers/join.js";
import join_default$1 from "../features/chinese-chess/handlers/join.js";
import join_default$2 from "../features/animal-chess/handlers/join.js";
import exit_default from "../features/minesweeper/handlers/exit.js";
import exit_default$1 from "../features/points24/handlers/exit.js";
import exit_default$2 from "../features/sokoban/handlers/exit.js";
import exit_default$3 from "../features/gobang/handlers/exit.js";
import exit_default$4 from "../features/chinese-chess/handlers/exit.js";
import exit_default$5 from "../features/animal-chess/handlers/exit.js";

// src/response/actions.ts
const exits = {
	minesweeper: exit_default,
	points24: exit_default$1,
	sokoban: exit_default$2,
	gobang: exit_default$3,
	"animal-chess": exit_default$5,
	"chinese-chess": exit_default$4
};
async function view(event, id) {
	if (!id) return sendText(event, "当前没有激活的游戏。", [[home]]);
	const missing = () => sendText(event, `当前没有进行中的${games[id].name}。`, menuRows(id));
	if (id === "points24") {
		const game = gamePools.getGame(event, id);
		if (!game) return missing();
		return sendCard(event, await renderBoard(Hand, { game }, playRows(id, "playing"), void 0, game.title));
	}
	if (id === "sokoban") {
		const game = gamePools.getGame(event, id);
		return game ? sendCard(event, await renderSokobanMessage(game)) : missing();
	}
	if (id === "minesweeper") {
		const game = gamePools.getGame(event, id);
		if (!game) return missing();
		return sendMineBoard(event, game.state === "playing" ? {
			...game,
			time: timeDiff(game.startTime, Date.now())
		} : game);
	}
	const room = boardRooms.getRoom(event, id);
	if (!room) return missing();
	const card = id === "gobang" ? renderGobangMessage(room) : id === "animal-chess" ? renderAnimalChessMessage(room) : renderChineseChessMessage(room);
	return sendCard(event, await card);
}
async function action(event) {
	const text = String(event.MessageText).trim().replace(/^[!！/#＃]\s*/, "");
	const named = gameIds.find((id) => text.endsWith(games[id].name));
	const active = gameIds.find((id) => id === gameSession.getActiveGame(event));
	if (text.startsWith("请求结束") && named) return requestConfirmation(event, named);
	if (text.startsWith("重新开始推箱子")) {
		const game = gamePools.getGame(event, "sokoban");
		return game ? requestConfirmation(event, "sokoban", game.levelIndex + 1) : view(event, "sokoban");
	}
	if (/^(确认|取消)操作/.test(text)) {
		const item = consumeConfirmation(event, text.split(/\s+/)[1]);
		if (!item) return sendText(event, "确认已过期或对局已变化，请重新操作。");
		if (text.startsWith("取消")) return sendText(event, "已取消操作。", [[["当前游戏", "/当前游戏"], home]]);
		return item.level ? openLevel(event, item.level) : exits[item.id](event);
	}
	if (!text.startsWith("再来一局")) return view(event, text === "查看牌面" ? "points24" : named ?? active);
	const round = lastRound(event, named);
	if (!round) return sendText(event, "暂无可重开的对局。", named ? menuRows(named) : [[home]]);
	const { id } = round;
	const room = boardRooms.getRoom(event, id);
	if (room && room.status !== "finished") return sendText(event, "已有对局，请先结束。", [[["查看棋盘", `/查看棋盘 ${games[id].name}`]]]);
	const single = gamePools.getGame(event, id);
	if (single?.status === "playing" || single?.state === "playing") return view(event, id);
	switch (id) {
		case "sokoban": return openLevel(event, round.level ?? 1);
		case "points24": return start_default(event);
		case "minesweeper": return startMine(event, round.difficulty);
		case "gobang": return round.versus ? join_default(event) : start_default$1(event);
		case "chinese-chess": return join_default$1(event);
		case "animal-chess": return join_default$2(event);
	}
}

export { action as default };