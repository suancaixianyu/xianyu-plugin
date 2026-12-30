import { sendCard } from "@src/infrastructure/platform/card";
import { renderBoard } from "@src/infrastructure/render/board";
import { hallRows } from "@src/shared/buttons";
import { games, gameIds } from "@src/shared/games";
import Help from "@src/shared/components/help";

export default async (event) => {
  const fallback = [
    "咸鱼游戏厅",
    ...gameIds.map((id) => games[id].name + "　/" + games[id].start),
    "发送「/游戏名帮助」查看玩法",
  ].join("\n");
  await sendCard(event, await renderBoard(Help, {}, hallRows, undefined, fallback));
};
