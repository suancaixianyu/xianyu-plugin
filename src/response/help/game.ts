import { sendCard } from "@src/infrastructure/platform/card";
import { renderBoard } from "@src/infrastructure/render/board";
import { menuRows, playRows } from "@src/shared/buttons";
import { games, type GameId } from "@src/shared/games";
import { gamePools } from "@src/services/game-pools";
import { boardRooms } from "@src/services/game-room";

export const gameHelp = (id: GameId, component: React.ComponentType) => async (event) => {
  const room = boardRooms.getRoom(event, id);
  const game = gamePools.getGame<{ state?: string; status?: string }>(event, id);
  const playing = game?.state === "playing" || game?.status === "playing";
  const rows =
    room || playing
      ? playRows(id, room?.status ?? "playing", Boolean(room && "undoRequest" in room && room.undoRequest))
          .map((row) => row.filter(([label]) => label !== "玩法"))
          .filter((row) => row.length)
      : menuRows(id);
  const fallback = [games[id].name + " · " + games[id].intro, ...rows.flat().map(([, cmd]) => cmd)].join(
    "\n",
  );
  await sendCard(event, await renderBoard(component, {}, rows, undefined, fallback));
};
