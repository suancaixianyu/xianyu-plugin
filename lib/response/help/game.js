import { sendCard } from "../../infrastructure/platform/card.js";
import { renderBoard } from "../../infrastructure/render/board.js";
import { menuRows, playRows } from "../../shared/buttons.js";
import { games } from "../../shared/games.js";
import { gamePools } from "../../services/game-pools.js";
import { boardRooms } from "../../services/game-room.js";

// src/response/help/game.ts
const gameHelp = (id, component) => async (event) => {
	const room = boardRooms.getRoom(event, id);
	const game = gamePools.getGame(event, id);
	const playing = game?.state === "playing" || game?.status === "playing";
	const rows = room || playing ? playRows(id, room?.status ?? "playing", Boolean(room && "undoRequest" in room && room.undoRequest)).map((row) => row.filter(([label]) => label !== "玩法")).filter((row) => row.length) : menuRows(id);
	const fallback = [games[id].name + " · " + games[id].intro, ...rows.flat().map(([, cmd]) => cmd)].join("\n");
	await sendCard(event, await renderBoard(component, {}, rows, void 0, fallback));
};

export { gameHelp };