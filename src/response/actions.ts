import { sendCard, sendText, type CardEvent } from "@src/infrastructure/platform/card";
import { renderBoard } from "@src/infrastructure/render/board";
import { gamePools } from "@src/services/game-pools";
import { gameSession } from "@src/services/game-session";
import { boardRooms } from "@src/services/game-room";
import { lastRound } from "@src/services/round-history";
import { requestConfirmation, consumeConfirmation } from "@src/services/confirmation";
import { games, gameIds, type GameId } from "@src/shared/games";
import { home, menuRows, playRows } from "@src/shared/buttons";
import { timeDiff } from "@src/shared/time";
import type { GobangRoom } from "@src/features/gobang/domain/game";
import type { AnimalChessRoom } from "@src/features/animal-chess/domain/game";
import type { ChineseChessRoom } from "@src/features/chinese-chess/domain/state";
import type { Game } from "@src/shared/types";
import type { SokobanGameState } from "@src/features/sokoban/domain/game";
import type { Points24GameState } from "@src/features/points24/domain/game";
import { renderGobangMessage } from "@src/features/gobang/handlers/shared";
import { renderChineseChessMessage } from "@src/features/chinese-chess/handlers/shared";
import { renderAnimalChessMessage } from "@src/features/animal-chess/handlers/shared";
import { renderSokobanMessage } from "@src/features/sokoban/handlers/shared";
import { sendMineBoard } from "@src/features/minesweeper/handlers/shared";
import Hand from "@src/features/points24/presentation/hand";
import { startMine as mines } from "@src/features/minesweeper/handlers/start";
import cards from "@src/features/points24/handlers/start";
import { openLevel } from "@src/features/sokoban/handlers/start";
import ai from "@src/features/gobang/handlers/start";
import versus from "@src/features/gobang/handlers/join";
import chess from "@src/features/chinese-chess/handlers/join";
import animals from "@src/features/animal-chess/handlers/join";
import exitMine from "@src/features/minesweeper/handlers/exit";
import exitCards from "@src/features/points24/handlers/exit";
import exitBoxes from "@src/features/sokoban/handlers/exit";
import exitGobang from "@src/features/gobang/handlers/exit";
import exitChess from "@src/features/chinese-chess/handlers/exit";
import exitAnimals from "@src/features/animal-chess/handlers/exit";

const exits = {
  minesweeper: exitMine,
  points24: exitCards,
  sokoban: exitBoxes,
  gobang: exitGobang,
  "animal-chess": exitAnimals,
  "chinese-chess": exitChess,
};

async function view(event: CardEvent, id?: GameId) {
  if (!id) return sendText(event, "当前没有激活的游戏。", [[home]]);
  const missing = () => sendText(event, `当前没有进行中的${games[id].name}。`, menuRows(id));
  if (id === "points24") {
    const game = gamePools.getGame<Points24GameState>(event, id);
    if (!game) return missing();
    return sendCard(event, await renderBoard(Hand, { game }, playRows(id, "playing"), undefined, game.title));
  }
  if (id === "sokoban") {
    const game = gamePools.getGame<SokobanGameState>(event, id);
    return game ? sendCard(event, await renderSokobanMessage(game)) : missing();
  }
  if (id === "minesweeper") {
    const game = gamePools.getGame<Game>(event, id);
    if (!game) return missing();
    return sendMineBoard(
      event,
      game.state === "playing" ? { ...game, time: timeDiff(game.startTime, Date.now()) } : game,
    );
  }
  const room = boardRooms.getRoom(event, id);
  if (!room) return missing();
  const card =
    id === "gobang"
      ? renderGobangMessage(room as GobangRoom)
      : id === "animal-chess"
        ? renderAnimalChessMessage(room as AnimalChessRoom)
        : renderChineseChessMessage(room as ChineseChessRoom);
  return sendCard(event, await card);
}

export default async function action(event: CardEvent & { MessageText?: string }) {
  const text = String(event.MessageText)
    .trim()
    .replace(/^[!！/#＃]\s*/, "");
  const named = gameIds.find((id) => text.endsWith(games[id].name));
  const active = gameIds.find((id) => id === gameSession.getActiveGame(event));
  if (text.startsWith("请求结束") && named) return requestConfirmation(event, named);
  if (text.startsWith("重新开始推箱子")) {
    const game = gamePools.getGame<SokobanGameState>(event, "sokoban");
    return game ? requestConfirmation(event, "sokoban", game.levelIndex + 1) : view(event, "sokoban");
  }
  if (/^(确认|取消)操作/.test(text)) {
    const item = consumeConfirmation(event, text.split(/\s+/)[1]);
    if (!item) return sendText(event, "确认已过期或对局已变化，请重新操作。");
    if (text.startsWith("取消")) return sendText(event, "已取消操作。", [[["当前游戏", "/当前游戏"], home]]);
    return item.level ? openLevel(event, item.level) : exits[item.id](event);
  }
  if (!text.startsWith("再来一局")) return view(event, text === "查看牌面" ? "points24" : (named ?? active));
  const round = lastRound(event, named);
  if (!round) return sendText(event, "暂无可重开的对局。", named ? menuRows(named) : [[home]]);
  const { id } = round;
  const room = boardRooms.getRoom(event, id);
  if (room && room.status !== "finished")
    return sendText(event, "已有对局，请先结束。", [[["查看棋盘", `/查看棋盘 ${games[id].name}`]]]);
  const single = gamePools.getGame<{ state?: string; status?: string }>(event, id);
  if (single?.status === "playing" || single?.state === "playing") return view(event, id);

  switch (id) {
    case "sokoban":
      return openLevel(event, round.level ?? 1);
    case "points24":
      return cards(event);
    case "minesweeper":
      return mines(event, round.difficulty);
    case "gobang":
      return round.versus ? versus(event) : ai(event);
    case "chinese-chess":
      return chess(event);
    case "animal-chess":
      return animals(event);
  }
}
