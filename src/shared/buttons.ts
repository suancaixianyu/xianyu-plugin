import type { Button, Rows } from "@src/infrastructure/platform/card";
import { games, gameIds, type GameId } from "./games";

export const home: Button = ["大厅", "/咸鱼帮助"];
export const hallRows: Rows = [gameIds.slice(0, 3), gameIds.slice(3)].map((ids) =>
  ids.map((id) => [games[id].name, `/${games[id].name}帮助`] as const),
);

export function menuRows(id: GameId): Rows {
  const rows: Rows = [];
  if (id === "minesweeper")
    rows.push([
      ["简单", "/扫雷"],
      ["中等", "/扫雷难度 中等"],
      ["困难", "/扫雷难度 困难"],
    ]);
  else if (id === "gobang")
    rows.push([
      ["人机", "/五子棋"],
      ["发起", "/发起五子棋"],
      ["加入", "/加入五子棋"],
    ]);
  else if (id === "chinese-chess" || id === "animal-chess")
    rows.push([
      ["发起对局", `/${games[id].start}`],
      ["加入对局", `/加入${games[id].name}`],
    ]);
  else if (id === "sokoban")
    rows.push([
      ["开始游戏", "/推箱子"],
      ["关卡列表", "/推箱子关卡列表"],
    ]);
  else rows.push([["开始抽牌", "/开始24点"]]);
  return [...rows, [home]];
}

export const answerRows: Rows = [
  [
    ["继续答题", "/24点解 ", false],
    ["查看牌面", "/查看牌面"],
  ],
];
export const undoRows: Rows = [
  [
    ["同意", "/中国象棋同意"],
    ["拒绝", "/中国象棋拒绝"],
  ],
];

export function replayRows(id: GameId): Rows {
  const again: Button = ["再来一局", `/再来一局 ${games[id].name}`];
  if (id === "minesweeper") return [[again, ["切换难度", "/扫雷帮助"], home]];
  if (id === "sokoban") return [[again, ["关卡列表", "/推箱子关卡列表"], home]];
  if (id === "gobang") return [[again, ["发起对局", "/发起五子棋"], home]];
  return [[again, home]];
}

export function playRows(id: GameId, state: "playing" | "waiting" | "finished", undo = false): Rows {
  const { name } = games[id];
  const help: Button = ["玩法", `/${name}帮助`];
  const end: Button = ["结束", `/请求结束${name}`];
  if (state === "waiting") return [[["加入对局", `/加入${name}`], help, ["取消", `/请求结束${name}`]]];
  if (state === "finished") return replayRows(id);
  if (id === "sokoban")
    return [
      [["撤回", "/推箱子撤回"], ["↑ 上", "/推箱子移动 w"], help],
      [
        ["← 左", "/推箱子移动 a"],
        ["↓ 下", "/推箱子移动 s"],
        ["右 →", "/推箱子移动 d"],
      ],
      [["关卡", "/推箱子关卡列表"], end, home],
      [["重开本关", "/重新开始推箱子"]],
    ];
  const controls: Button[] = [help, home, end];
  if (id === "minesweeper")
    return [
      [
        ["翻开", "/扫雷翻开 ", false],
        ["标记", "/扫雷标记 ", false],
        ["取消标记", "/扫雷取消标记 ", false],
      ],
      controls,
    ];
  if (id === "chinese-chess")
    return undo
      ? [...undoRows, controls]
      : [
          [
            ["移子", "/中国象棋移子 ", false],
            ["悔棋", "/中国象棋悔棋"],
          ],
          controls,
        ];
  const action: Button =
    id === "points24"
      ? ["答题", "/24点解 ", false]
      : id === "gobang"
        ? ["落子", "/五子棋落子 ", false]
        : ["移动", "/斗兽棋移动 ", false];
  return [[action, ...controls]];
}
