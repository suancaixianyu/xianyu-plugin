import "./app/builtins.js";
import { helpPrefix } from "./app/config.js";
import { gameRegistry } from "./services/game-registry.js";
import { Router } from "alemonjs";

// src/router.ts
const prefixes = [
	"/",
	"#",
	"＃",
	"!",
	"！"
];
const events = [
	"message.create",
	"private.message.create",
	"interaction.create",
	"private.interaction.create"
];
const router = Router.create({ events: [...events] });
router.res({ events: [...events] }, () => import("./response/session/res.js"));
const appGroup = router.group({
	routeText: {
		prefixes,
		stripPrefix: true,
		allowBare: true
	},
	duplicateKey: "throw",
	fallback: {
		suggest: false,
		allowPrefixMatch: true
	}
});
const registerAliases = (paths, importer) => {
	for (const path of paths) appGroup.use(path, importer);
};
router.res({
	events: [...events],
	regular: /^(?:[!！/#＃]\s*)?(?:(?:当前游戏|查看牌面|重新开始推箱子)|(?:查看棋盘|再来一局)(?:\s+(?:五子棋|中国象棋|斗兽棋|推箱子|扫雷|24点))?|请求结束(?:五子棋|中国象棋|斗兽棋|推箱子|扫雷|24点)|(?:确认|取消)操作\s+[a-f0-9-]+)$/
}, () => import("./response/actions.js"));
for (const compactRoute of gameRegistry.getCompactRoutes()) router.res({
	events: [...events],
	regular: compactRoute.pattern
}, compactRoute.importer);
router.group({ routeText: {
	prefixes,
	stripPrefix: true,
	allowBare: false
} }).use("你好", () => import("./response/hello/res.js"));
registerAliases([
	"帮助",
	"菜单",
	"指令",
	"咸鱼帮助",
	"xianyu帮助",
	"xy帮助",
	"咸鱼菜单",
	"插件帮助"
], () => import("./response/help/res.js"));
registerAliases([
	"xy设置AI对手",
	"xianyu设置AI对手",
	"咸鱼设置AI对手"
], () => import("./response/game-agent/res.js"));
for (const route of gameRegistry.getRoutes()) registerAliases(route.aliases, route.importer);
var router_default = router.define;

export { router_default as default };