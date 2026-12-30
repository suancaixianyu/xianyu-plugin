import HelpBanner from "./HelpBanner.js";
import { GameArt } from "./Artwork.js";
import { Page } from "./Page.js";
import { gameIds, games } from "../games.js";
import React from "react";

// src/shared/components/help.tsx
function Help() {
	return /* @__PURE__ */ React.createElement(Page, { footer: "发送「/游戏名帮助」查看玩法，例如 /扫雷帮助" }, /* @__PURE__ */ React.createElement("style", null, `
      .tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
      .tile{position:relative;border-radius:24px;padding:18px 8px 20px;text-align:center;overflow:hidden;isolation:isolate;border:2px solid #17385415;box-shadow:0 4px 0 #16364b14}
      .tile:before{content:"";position:absolute;border:18px solid #ffffff65;width:182px;height:182px;right:-52px;top:-33px;border-radius:50%;z-index:-1}
      .tile .sprite{filter:drop-shadow(0 5px 0 #193a5424);position:absolute;left:50%;transform:translateX(-50%);top:16px}
      .tile h2{font-size:37px;line-height:1.3}.tile p{font-size:21px;font-weight:550;margin:6px 0 18px}
      .tile strong{display:inline-block;color:white;font-size:23px;line-height:1.5;border-radius:14px;padding:5px 15px}
    `), /* @__PURE__ */ React.createElement(HelpBanner, { badge: "一个人闯关，两个人对弈" }), /* @__PURE__ */ React.createElement("main", null, [["单人挑战", "随时开一局"], ["棋盘对战", "邀请群友加入"]].map(([title, hint], i) => /* @__PURE__ */ React.createElement(React.Fragment, { key: title }, /* @__PURE__ */ React.createElement("h2", { className: "bar" }, title, /* @__PURE__ */ React.createElement("small", null, hint)), /* @__PURE__ */ React.createElement("div", { className: "tiles" }, gameIds.slice(i * 3, i * 3 + 3).map((id) => {
		const g = games[id];
		return /* @__PURE__ */ React.createElement("div", {
			key: id,
			className: "tile",
			style: {
				background: g.tint,
				color: g.shade
			}
		}, /* @__PURE__ */ React.createElement(GameArt, {
			id,
			size: 126
		}), /* @__PURE__ */ React.createElement("h2", { style: { marginTop: 132 } }, g.name), /* @__PURE__ */ React.createElement("p", null, g.intro), /* @__PURE__ */ React.createElement("strong", { style: { background: g.color } }, "/", g.start));
	})))), /* @__PURE__ */ React.createElement("p", { style: {
		fontSize: 22,
		textAlign: "center",
		marginTop: 26
	} }, "五子棋默认人机对战　·　双人请发 ", /* @__PURE__ */ React.createElement("b", null, "/发起五子棋")), /* @__PURE__ */ React.createElement("p", { style: {
		fontSize: 21,
		textAlign: "center",
		marginTop: 10
	} }, "查看进度 ", /* @__PURE__ */ React.createElement("b", null, "/当前游戏"), "　·　沿用上局设置 ", /* @__PURE__ */ React.createElement("b", null, "/再来一局"))));
}

export { Help as default };