import React, { type ReactNode } from "react";
import { games, type GameId } from "../games";
import { GameArt } from "./Artwork";

const styles = `
*{box-sizing:border-box}body{margin:0;width:800px;font:24px/1.46 "PingFang SC","Microsoft YaHei",system-ui,sans-serif;color:#193a54;background:#fffaf0}
h1,h2,p{margin:0}h1{font-size:52px;line-height:1.22;letter-spacing:1px}h2{font-size:30px}
main{padding:0 28px 8px}.bar{display:flex;align-items:center;gap:13px;margin:27px 0 16px}
.bar:before{content:"";background:var(--color);width:9px;height:30px;border-radius:7px}
.bar small{margin-left:auto;font-weight:500;color:#637887;font-size:20px}
footer{padding:23px 28px 28px;display:flex;align-items:center;gap:14px;font-size:21px;font-weight:600;color:#526e7d}
footer:before,footer:after{content:"";height:2px;flex:1;background:#e3dbca}
.hero{position:relative;display:flex;align-items:center;padding:23px 32px;gap:16px;isolation:isolate;color:white;overflow:hidden;background:linear-gradient(112deg,var(--shade),var(--color))}
.hero:before{content:"";position:absolute;inset:0;background:radial-gradient(#fff3 1.5px,transparent 2px) 0 0/15px 15px;mask-image:linear-gradient(100deg,transparent 25%,black);z-index:-1}
.hero .tag{display:inline-block;font-size:21px;color:#ffdf87;font-weight:750;margin-bottom:7px;letter-spacing:2px}
.hero .emblem{background:var(--tint);border:5px solid #ffffffb3;border-radius:50%;width:130px;height:130px;display:grid;place-items:center;transform:rotate(5deg)}
.metric{margin-left:auto;text-align:right;max-width:385px}
.metric b,.metric span{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.metric b{font-size:34px;color:#fff0ab}.metric span{font-size:23px}
.status{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:16px 26px;background:var(--tint);color:var(--shade);font-weight:700}
.status span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.status span:last-child{flex-shrink:0}
.play{display:flex;justify-content:center;padding:18px 0 0}
.play>div{overflow:hidden;border-radius:14px}
.hint{margin:18px 22px 0;text-align:center;font-size:24px;font-weight:600;overflow-wrap:anywhere}
`;

export function Page({
  id,
  children,
  footer = "咸鱼游戏厅　·　/咸鱼帮助",
}: {
  id?: GameId;
  children: ReactNode;
  footer?: string;
}) {
  const theme = id ? games[id] : { color: "#078594", shade: "#144b69", tint: "#caf3eb" };
  return (
    <html lang="zh-CN">
      <head>
        <meta charSet="utf-8" />
        <style>{styles}</style>
      </head>
      <body
        style={
          { "--color": theme.color, "--shade": theme.shade, "--tint": theme.tint } as React.CSSProperties
        }
      >
        {children}
        <footer>{footer}</footer>
      </body>
    </html>
  );
}

export function Banner({
  id,
  tag,
  value,
  detail,
}: {
  id: GameId;
  tag: string;
  value?: string;
  detail?: string;
}) {
  return (
    <header className="hero">
      <div className="emblem">
        <GameArt id={id} size={106} />
      </div>
      <div>
        <div className="tag">{tag}</div>
        <h1>{games[id].name}</h1>
      </div>
      <div className="metric">
        <b>{value}</b>
        <span>{detail}</span>
      </div>
    </header>
  );
}

export function BoardPage({
  id,
  status,
  player,
  stats,
  hint,
  children,
  done,
}: {
  id: GameId;
  status: string;
  player?: string;
  stats: [string, string];
  hint: string;
  children: ReactNode;
  done?: boolean;
}) {
  return (
    <Page id={id}>
      <Banner id={id} tag={done ? "本局结算" : games[id].tag} value={status} detail={player} />
      <div className="status">
        <span>{stats[0]}</span>
        <span>{stats[1]}</span>
      </div>
      <div className="play">{children}</div>
      <div className="hint">{hint}</div>
    </Page>
  );
}
