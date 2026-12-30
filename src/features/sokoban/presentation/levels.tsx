import React from "react";
import { Page, Banner } from "@src/shared/components/Page";
import { getSokobanLevels } from "../domain/game";
import { visibleGrid } from "./map";

const levels = getSokobanLevels().map(visibleGrid);
const colors = ["#fff3d8", "#455579", "#11acbf", "#ef8c26", "#d83f36", "#299667", "#d83f36"];
export default function Levels({
  numbers,
  page,
  total,
  current,
}: {
  numbers: number[];
  page: number;
  total: number;
  current?: number;
}) {
  return (
    <Page id="sokoban">
      <Banner
        id="sokoban"
        tag="关卡选择"
        value={`第 ${page} / ${total} 页`}
        detail={`共 ${levels.length} 关`}
      />
      <main>
        <h2 className="bar">
          选择关卡<small>切换关卡前会请你确认</small>
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 16 }}>
          {numbers.map((n) => {
            const grid = levels[n - 1];
            const size = Math.floor(Math.min(292 / grid[0].length, 146 / grid.length));
            return (
              <section
                key={n}
                style={{
                  background: current === n ? "#fff0c4" : "white",
                  padding: 15,
                  borderRadius: 20,
                  border: current === n ? "3px solid #d07819" : "3px solid #f1e1ca",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontWeight: 800,
                    color: "#763719",
                  }}
                >
                  <span>
                    第 {n} 关{current === n ? " · 当前" : ""}
                  </span>
                  <span>/推箱子{n}</span>
                </div>
                <div style={{ display: "grid", placeItems: "center", height: 164 }}>
                  <div
                    style={{ display: "grid", gridTemplateColumns: `repeat(${grid[0].length},${size}px)` }}
                  >
                    {grid.flat().map((cell, i) => (
                      <span
                        key={i}
                        style={{
                          height: size,
                          background: colors[cell],
                          borderRadius: cell === 2 || cell === 4 ? size : 2,
                          border: "0.5px solid #ffffff55",
                        }}
                      />
                    ))}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </main>
    </Page>
  );
}
