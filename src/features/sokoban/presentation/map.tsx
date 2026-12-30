import React from "react";
import { BoardPage } from "@src/shared/components/Page";
import { Sprite } from "@src/shared/components/Artwork";
import {
  findSokobanPlayer,
  type SokobanMap as Grid,
  getCurrentSokobanMap,
  sokobanLevelCount,
  type SokobanGameState,
} from "../domain/game";

// 只裁掉墙外不可达的空白。箱子当作可达地面，保证推开后视口不跳动。
export function visibleGrid(map: Grid) {
  const player = findSokobanPlayer(map);
  if (!player) return map;
  const queue = [player];
  const seen = new Set<number>();
  const rows: number[] = [],
    cols: number[] = [];
  for (const [x, row] of map.entries()) {
    for (const [y, value] of row.entries()) {
      if (value) {
        rows.push(x);
        cols.push(y);
      }
    }
  }
  for (const { x, y } of queue) {
    const key = x * map[0].length + y;
    if (seen.has(key) || map[x]?.[y] === undefined || map[x][y] === 1) continue;
    seen.add(key);
    rows.push(x);
    cols.push(y);
    queue.push({ x: x + 1, y }, { x: x - 1, y }, { x, y: y + 1 }, { x, y: y - 1 });
  }
  return map
    .slice(Math.min(...rows), Math.max(...rows) + 1)
    .map((row) => row.slice(Math.min(...cols), Math.max(...cols) + 1));
}

export default function SokobanMap({ game }: { game: SokobanGameState }) {
  const map = visibleGrid(getCurrentSokobanMap(game));
  const cells = map.flat();
  const size = Math.floor(736 / Math.max(map.length, map[0].length));
  const done = game.status === "win";
  return (
    <BoardPage
      id="sokoban"
      status={done ? "全部通关" : `第 ${game.levelIndex + 1} / ${sokobanLevelCount} 关`}
      done={done}
      stats={[
        "已归位 " +
          cells.filter((n) => n === 5).length +
          " / " +
          cells.filter((n) => n === 3 || n === 5).length,
        game.moveCount + " 步",
      ]}
      hint={done ? "发送 /推箱子关卡列表 选择关卡" : "/w 上　/a 左　/s 下　/d 右　·　可连续移动"}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${map[0].length}, ${size}px)`,
          gridAutoRows: size,
          background: "#dac69e",
          border: "6px solid #784e3b",
        }}
      >
        {cells.map((n, i) => {
          const wall = n === 1,
            box = n === 3 || n === 5,
            on = n === 5 || n === 6;
          return (
            <div
              key={i}
              style={{
                display: "grid",
                placeItems: "center",
                position: "relative",
                background: wall ? "#344364" : on ? "#80edac" : "#f6e7c6",
                boxShadow: on ? "inset 0 0 0 3px #12805e" : "inset 0 0 0 1px #523b2522",
              }}
            >
              {wall ? (
                <Sprite name="wall" size={size} />
              ) : box ? (
                <Sprite name="sokoban" size={size - (on ? 9 : 2)} />
              ) : n === 4 || n === 6 ? (
                <Sprite name="fish" size={size - 4} />
              ) : n === 2 ? (
                <Sprite name="target" size={Math.round(size * 0.66)} />
              ) : null}
              {n === 5 && (
                <b
                  style={{
                    position: "absolute",
                    right: 1,
                    bottom: 1,
                    borderRadius: "50%",
                    color: "white",
                    background: "#08764c",
                    fontSize: size * 0.4,
                    lineHeight: 1,
                    padding: 3,
                  }}
                >
                  ✓
                </b>
              )}
            </div>
          );
        })}
      </div>
    </BoardPage>
  );
}
