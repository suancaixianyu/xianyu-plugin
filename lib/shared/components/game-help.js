import HelpBanner from "./HelpBanner.js";
import { Page } from "./Page.js";
import React from "react";

// src/shared/components/game-help.tsx
function GameHelp({ id, subtitle, badge, commands, tips, flow }) {
	return /* @__PURE__ */ React.createElement(Page, { id }, /* @__PURE__ */ React.createElement(HelpBanner, {
		id,
		badge
	}), /* @__PURE__ */ React.createElement("main", null, /* @__PURE__ */ React.createElement("p", { style: {
		marginTop: 22,
		color: "var(--shade)",
		fontWeight: 600
	} }, subtitle), /* @__PURE__ */ React.createElement("h2", { className: "bar" }, "操作指令", /* @__PURE__ */ React.createElement("small", null, "发送右侧示例")), /* @__PURE__ */ React.createElement("div", { style: {
		background: "white",
		border: "2px solid #e6dfcf",
		borderRadius: 24,
		padding: "0 22px"
	} }, commands.map(({ name, desc, use }, i) => /* @__PURE__ */ React.createElement("div", {
		key: name,
		style: {
			padding: "16px 0",
			borderTop: i ? "2px dashed #e7e0d1" : ""
		}
	}, /* @__PURE__ */ React.createElement("div", { style: {
		display: "flex",
		alignItems: "center",
		justifyContent: "space-between",
		gap: 14
	} }, /* @__PURE__ */ React.createElement("b", { style: { fontSize: 26 } }, name), /* @__PURE__ */ React.createElement("strong", { style: {
		background: "var(--tint)",
		color: "var(--shade)",
		borderRadius: 12,
		padding: "4px 12px",
		fontSize: 25
	} }, use)), /* @__PURE__ */ React.createElement("p", { style: {
		color: "#506476",
		fontSize: 22,
		marginTop: 4
	} }, desc)))), /* @__PURE__ */ React.createElement("h2", { className: "bar" }, "一局怎么玩"), flow.map((line, i) => /* @__PURE__ */ React.createElement("div", {
		key: line,
		style: {
			display: "flex",
			alignItems: "baseline",
			gap: 12,
			marginBottom: 8
		}
	}, /* @__PURE__ */ React.createElement("b", { style: { color: "var(--color)" } }, "0", i + 1), line)), /* @__PURE__ */ React.createElement("div", { style: {
		background: "var(--tint)",
		borderRadius: 18,
		padding: "15px 20px",
		fontSize: 22,
		color: "var(--shade)",
		marginTop: 19
	} }, /* @__PURE__ */ React.createElement("p", null, "· ", id === "points24" ? "/查看牌面" : "/查看棋盘", " 查看本局，结束后可发 /再来一局。"), tips.map((tip) => /* @__PURE__ */ React.createElement("p", { key: tip }, "· ", tip)))));
}

export { GameHelp as default };