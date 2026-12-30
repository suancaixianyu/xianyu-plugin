import { Sprite } from "@src/shared/components/Artwork";
import flag from "@src/assets/arcade/fluent/triangular_flag.svg";
import React from "react";
import { BoardPage } from "@src/shared/components/Page";
import type { Game } from "@src/shared/types";

const colors = ["", "#165cb5", "#08724e", "#c6372a", "#5439a4", "#94332d", "#027385", "#273455", "#556476"];

export default function MinesweeperMap({ game }: { game: Game }) {
  const size = Math.floor(750 / (game.col + 1));
  const axis = Array.from({ length: game.col }, (_, i) => i);
  const done = game.state !== "playing";
  const label =
    game.state === "lose" ? "踩到地雷" : game.state === "win" ? "排雷成功" : "剩余雷数 " + game.remain;
  return (
    <BoardPage
      id="minesweeper"
      done={done}
      status={label}
      player={`${game.time} 秒`}
      stats={[`${game.row} × ${game.col}　共 ${game.mine} 雷`, "已标记 " + (game.mine - game.remain)]}
      hint={done ? "发送 /再来一局 沿用上局设置" : "/翻开 A0　·　/标记 B2　·　/取消标记 B2"}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${game.col + 1},${size}px)`,
          gridAutoRows: size,
          background: "#153f5c",
          padding: 6,
          fontSize: Math.min(32, size * 0.64),
          fontWeight: 800,
          textAlign: "center",
          lineHeight: size + "px",
          color: "white",
        }}
      >
        <div />
        {axis.map((i) => (
          <div key={i}>{i}</div>
        ))}
        {Array.from({ length: game.row }, (_, x) => (
          <React.Fragment key={x}>
            <div>{String.fromCharCode(65 + x)}</div>
            {axis.map((y) => {
              const cell = game.map[x + "-" + y];
              const open = cell.isOpen || game.state === "lose";
              const hit = open && cell.isMine && game.select.x === x && game.select.y === y;
              return (
                <div
                  key={y}
                  style={{
                    margin: 1,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: Math.min(size * 0.12, 8),
                    background: hit
                      ? "#fe7554"
                      : open
                        ? "#f1f9f7"
                        : cell.isFlag
                          ? "#ffdc7f"
                          : "linear-gradient(#91dfeb,#50b5cf)",
                    boxShadow: open ? "none" : "inset 0 -4px #174f7952, inset 0 3px #ffffff87",
                    color: open ? (cell.isMine ? "#183148" : colors[cell.value]) : "#bc3424",
                  }}
                >
                  {open && cell.isMine ? (
                    <Sprite name="minesweeper" size={size - 5} />
                  ) : open ? (
                    cell.value || ""
                  ) : cell.isFlag ? (
                    <img src={flag} width={size - 4} height={size - 4} alt="旗" />
                  ) : null}
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </div>
    </BoardPage>
  );
}
