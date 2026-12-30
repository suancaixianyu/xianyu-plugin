import React from "react";
import xiangqi from "@src/assets/arcade/xiangqi.png";
import banners from "@src/assets/arcade/banners.png";
import { games, type GameId } from "../games";

// 图集按 800px 宽显示时高 1600px，每幅上下各内收约 2px，避免相邻场景露边。
const scenes = {
  hall: 0,
  minesweeper: 1,
  points24: 2,
  sokoban: 3,
  gobang: 4,
  "animal-chess": 6,
} as const;

export default function HelpBanner({ id, badge }: { id?: GameId; badge: string }) {
  const chess = id === "chinese-chess";
  const offset = chess ? 0 : Math.round((scenes[id ?? "hall"] * 1600) / 7) + 2;
  return (
    <header
      className="guide-cover"
      style={{
        backgroundColor: id ? games[id].shade : "#124563",
        backgroundImage: `url(${chess ? xiangqi : banners})`,
        backgroundSize: chess ? "800px 394px" : "800px auto",
        backgroundPosition: `0 -${offset}px`,
      }}
    >
      <style>{`
        .guide-cover{height:224px;background-repeat:no-repeat;color:#fff;position:relative}
        .guide-copy{height:100%;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;
          padding-left:35px;background:linear-gradient(90deg,#08152b55,#08152b38 32%,transparent 57%)}
        .guide-copy h1{font-size:64px;font-weight:950;letter-spacing:2px;line-height:1.25;
          margin:6px 0 8px;text-shadow:0 4px 0 #071932a8,0 2px 12px #07193277}
        .guide-copy b{font-size:20px;letter-spacing:2px;color:#ffe08a;display:flex;align-items:center;gap:10px}
        .guide-copy b:before{content:"";width:16px;height:20px;background:currentColor;
          clip-path:polygon(50% 0,65% 36%,100% 50%,65% 64%,50% 100%,35% 64%,0 50%,35% 36%)}
        .guide-copy b:after{content:"";width:82px;height:2px;background:linear-gradient(90deg,#ffd77a,transparent)}
        .guide-copy p{font-size:24px;letter-spacing:1px;color:#fff7df;font-weight:650;text-shadow:0 2px 5px #091933}
      `}</style>
      <div className="guide-copy">
        <b>{id ? "玩法手册" : "休闲小游戏"}</b>
        <h1>{id ? games[id].name : "咸鱼游戏厅"}</h1>
        <p>{badge}</p>
      </div>
    </header>
  );
}
