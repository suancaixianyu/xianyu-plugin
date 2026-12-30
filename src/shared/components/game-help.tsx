import React from "react";
import HelpBanner from "./HelpBanner";
import { Page } from "./Page";
import type { GameId } from "../games";

interface GameHelpProps {
  id: GameId;
  subtitle: string;
  badge: string;
  commands: { name: string; desc: string; use: `/${string}` }[];
  tips: string[];
  flow: string[];
}

export default function GameHelp({ id, subtitle, badge, commands, tips, flow }: GameHelpProps) {
  return (
    <Page id={id}>
      <HelpBanner id={id} badge={badge} />
      <main>
        <p style={{ marginTop: 22, color: "var(--shade)", fontWeight: 600 }}>{subtitle}</p>
        <h2 className="bar">
          操作指令<small>发送右侧示例</small>
        </h2>
        <div
          style={{ background: "white", border: "2px solid #e6dfcf", borderRadius: 24, padding: "0 22px" }}
        >
          {commands.map(({ name, desc, use }, i) => (
            <div key={name} style={{ padding: "16px 0", borderTop: i ? "2px dashed #e7e0d1" : "" }}>
              <div
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14 }}
              >
                <b style={{ fontSize: 26 }}>{name}</b>
                <strong
                  style={{
                    background: "var(--tint)",
                    color: "var(--shade)",
                    borderRadius: 12,
                    padding: "4px 12px",
                    fontSize: 25,
                  }}
                >
                  {use}
                </strong>
              </div>
              <p style={{ color: "#506476", fontSize: 22, marginTop: 4 }}>{desc}</p>
            </div>
          ))}
        </div>
        <h2 className="bar">一局怎么玩</h2>
        {flow.map((line, i) => (
          <div key={line} style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 8 }}>
            <b style={{ color: "var(--color)" }}>0{i + 1}</b>
            {line}
          </div>
        ))}
        <div
          style={{
            background: "var(--tint)",
            borderRadius: 18,
            padding: "15px 20px",
            fontSize: 22,
            color: "var(--shade)",
            marginTop: 19,
          }}
        >
          <p>· {id === "points24" ? "/查看牌面" : "/查看棋盘"} 查看本局，结束后可发 /再来一局。</p>
          {tips.map((tip) => (
            <p key={tip}>· {tip}</p>
          ))}
        </div>
      </main>
    </Page>
  );
}
