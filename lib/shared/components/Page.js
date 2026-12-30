import { games } from "../games.js";
import { GameArt } from "./Artwork.js";
import React from "react";

// src/shared/components/Page.tsx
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
function Page({ id, children, footer = "咸鱼游戏厅　·　/咸鱼帮助" }) {
	const theme = id ? games[id] : {
		color: "#078594",
		shade: "#144b69",
		tint: "#caf3eb"
	};
	return /* @__PURE__ */ React.createElement("html", { lang: "zh-CN" }, /* @__PURE__ */ React.createElement("head", null, /* @__PURE__ */ React.createElement("meta", { charSet: "utf-8" }), /* @__PURE__ */ React.createElement("style", null, styles)), /* @__PURE__ */ React.createElement("body", { style: {
		"--color": theme.color,
		"--shade": theme.shade,
		"--tint": theme.tint
	} }, children, /* @__PURE__ */ React.createElement("footer", null, footer)));
}
function Banner({ id, tag, value, detail }) {
	return /* @__PURE__ */ React.createElement("header", { className: "hero" }, /* @__PURE__ */ React.createElement("div", { className: "emblem" }, /* @__PURE__ */ React.createElement(GameArt, {
		id,
		size: 106
	})), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "tag" }, tag), /* @__PURE__ */ React.createElement("h1", null, games[id].name)), /* @__PURE__ */ React.createElement("div", { className: "metric" }, /* @__PURE__ */ React.createElement("b", null, value), /* @__PURE__ */ React.createElement("span", null, detail)));
}
function BoardPage({ id, status, player, stats, hint, children, done }) {
	return /* @__PURE__ */ React.createElement(Page, { id }, /* @__PURE__ */ React.createElement(Banner, {
		id,
		tag: done ? "本局结算" : games[id].tag,
		value: status,
		detail: player
	}), /* @__PURE__ */ React.createElement("div", { className: "status" }, /* @__PURE__ */ React.createElement("span", null, stats[0]), /* @__PURE__ */ React.createElement("span", null, stats[1])), /* @__PURE__ */ React.createElement("div", { className: "play" }, children), /* @__PURE__ */ React.createElement("div", { className: "hint" }, hint));
}

export { Banner, BoardPage, Page };