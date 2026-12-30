import heart from "@src/assets/arcade/fluent/heart_suit.svg";
import club from "@src/assets/arcade/fluent/club_suit.svg";
import diamond from "@src/assets/arcade/fluent/diamond_suit.svg";
import spade from "@src/assets/arcade/fluent/spade_suit.svg";
import React from "react";
import { BoardPage } from "@src/shared/components/Page";
import type { Points24GameState } from "../domain/game";

const suits = [heart, club, diamond, spade];

export default function Hand({
  game,
  answer,
  time,
}: {
  game: Points24GameState;
  answer?: string;
  time?: string;
}) {
  return (
    <BoardPage
      id="points24"
      status={answer ? "答对了！" : "目标 24"}
      player={answer ? time + " 秒" : "加减乘除 · 括号"}
      done={!!answer}
      stats={["本局手牌", "A = 1　J = 11　Q = 12　K = 13"]}
      hint={answer ? answer + " = 24" : "四张牌各用一次　·　示例 /解 (8-2)*(3+1)"}
    >
      <div
        style={{
          width: 748,
          padding: "40px 22px",
          display: "flex",
          justifyContent: "space-around",
          background: "radial-gradient(ellipse at 50% 10%,#956bd5,#462879)",
        }}
      >
        {game.cards.map((card, i) => (
          <div
            key={i}
            style={{
              width: 155,
              height: 219,
              position: "relative",
              background: "#fffcf4",
              borderRadius: 16,
              boxShadow: "0 8px 0 #271c52, inset 0 0 0 5px #e9d2ac",
              color: i % 2 ? "#203658" : "#ce4843",
              transform: `rotate(${(i - 1.5) * 3}deg)`,
              display: "grid",
              placeItems: "center",
            }}
          >
            <img src={suits[i]} alt="" width={41} style={{ position: "absolute", top: 10, left: 10 }} />
            <b style={{ fontSize: 83 }}>{card}</b>
            <img
              src={suits[i]}
              alt=""
              width={41}
              style={{ position: "absolute", bottom: 10, right: 10, transform: "rotate(180deg)" }}
            />
          </div>
        ))}
      </div>
    </BoardPage>
  );
}
