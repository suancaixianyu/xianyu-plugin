import type { Button, Rows } from "@src/infrastructure/platform/card";
import { games, gameIds, type GameId } from "./games";

const home: Button = ["大厅", "/咸鱼帮助"];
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

export function playRows(id: GameId, state: "playing" | "waiting" | "finished", undo = false): Rows {
  const { name } = games[id];
  const help: Button = ["玩法", `/${name}帮助`];
  // 结束指令只填入输入框，避免误触或旧消息直接终止新局。
  const end: Button = ["结束", `/结束${name}`, false];
  if (state === "waiting") return [[["加入对局", `/加入${name}`], help, home]];
  if (state === "finished")
    return id === "chinese-chess" || id === "animal-chess" || id === "gobang"
      ? [[["关闭棋局", `/结束${name}`, false], help, home]]
      : menuRows(id);
  if (id === "sokoban")
    return [
      [
        ["↑ 上", "/推箱子移动 w"],
        ["撤回", "/推箱子撤回"],
      ],
      [
        ["← 左", "/推箱子移动 a"],
        ["↓ 下", "/推箱子移动 s"],
        ["右 →", "/推箱子移动 d"],
      ],
      [help, home, end],
    ];
  if (id === "chinese-chess")
    return [
      undo
        ? [
            ["同意", "/中国象棋同意"],
            ["拒绝", "/中国象棋拒绝"],
          ]
        : [["悔棋", "/中国象棋悔棋"]],
      [help, home, end],
    ];
  return [[help, home, end]];
}
