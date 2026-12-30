import { Router } from "alemonjs";
import "@src/app/builtins";
import { helpPrefix } from "@src/app/config";
import { gameRegistry } from "@src/services/game-registry";

const prefixes = [helpPrefix, "#", "＃", "!", "！"];
const events = [
  "message.create",
  "private.message.create",
  "interaction.create",
  "private.interaction.create",
] as const;

const router = Router.create({ events: [...events] });

router.res(
  {
    events: [...events],
  },
  () => import("@src/response/session/res"),
);

const appGroup = router.group({
  routeText: {
    prefixes,
    stripPrefix: true,
    allowBare: true,
  },
  duplicateKey: "throw",
  fallback: {
    suggest: false,
    allowPrefixMatch: true,
  },
});

const registerAliases = (paths: string[], importer: () => Promise<unknown>) => {
  for (const path of paths) {
    appGroup.use(path, importer);
  }
};

router.res(
  {
    events: [...events],
    regular:
      /^(?:[!！/#＃]\s*)?(?:(?:当前游戏|查看牌面|重新开始推箱子)|(?:查看棋盘|再来一局)(?:\s+(?:五子棋|中国象棋|斗兽棋|推箱子|扫雷|24点))?|请求结束(?:五子棋|中国象棋|斗兽棋|推箱子|扫雷|24点)|(?:确认|取消)操作\s+[a-f0-9-]+)$/,
  },
  () => import("@src/response/actions"),
);

for (const compactRoute of gameRegistry.getCompactRoutes()) {
  router.res(
    {
      events: [...events],
      regular: compactRoute.pattern,
    },
    compactRoute.importer,
  );
}

// 普通问候交给聊天插件；仅显式命令才由本插件响应。
router
  .group({
    routeText: { prefixes, stripPrefix: true, allowBare: false },
  })
  .use("你好", () => import("@src/response/hello/res"));
registerAliases(
  ["帮助", "菜单", "指令", "咸鱼帮助", "xianyu帮助", "xy帮助", "咸鱼菜单", "插件帮助"],
  () => import("@src/response/help/res"),
);
registerAliases(
  ["xy设置AI对手", "xianyu设置AI对手", "咸鱼设置AI对手"],
  () => import("@src/response/game-agent/res"),
);

for (const route of gameRegistry.getRoutes()) {
  registerAliases(route.aliases, route.importer);
}

export default router.define;
