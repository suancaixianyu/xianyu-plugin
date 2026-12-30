# 咸鱼小游戏开发指南

插件由 `src/index.ts` 注册消息路由、Expose 服务和生命周期。新增游戏可从 `src/features/template-game` 复制一个独立目录，模板本身不参与注册。

## 一条消息如何进入游戏

1. `src/router.ts` 接收群聊、私聊及对应的交互事件。`response/session/res.ts` 先查当前玩家激活的游戏，把「/翻开 A1」等短指令转成游戏指令。
2. 路由按注册顺序检查 `compactRoutes` 的正则和 `routes` 的别名，指令和展示示例统一以 `/` 开头，兼容 `#`、`＃`、`!`、`！` 和原有裸指令。普通问候、未开局的五子棋坐标和推箱子撤回应继续传给下游。
3. `features/<游戏>/handlers` 解析事件，调用本游戏的 `services` 和 `domain`。规则和状态变更由游戏模块实现，聊天回复与工具返回值分别组装。
4. `presentation` 提供 TSX 组件。公共棋盘渲染和玩家身份读取位于 `infrastructure/render` 与 `infrastructure/platform`。
5. 外部工具从 `expose/index.ts` 进入各游戏的 `expose.ts`。完整操作名和参数见[对外接口](game-expose.md)。

## 对局和生命周期

- 单人游戏按用户、所在群或私聊、游戏标识区分。用 `services/game-pools.ts` 读写状态，用 `services/game-session.ts` 激活或结束快捷操作。
- 棋类房间由 `services/game-room.ts` 管理，优先按宿主的 `guid` 和游戏标识定位。缺少 `guid` 时采用群或私聊作用域。异步外部调用返回后先核对房间是否仍有效。
- 退出时清理对局、当前玩家的激活状态和工具绑定。`app/lifecycle.ts` 在卸载时释放内存状态。AI 对手偏好沿用 `data/ai-opponents.json`，对局不跨进程保存。

## 新增游戏

1. 复制模板，替换目录名、导入路径、游戏标识、状态类型、别名和快捷规则。在 `domain` 实现规则，为消息和工具需要共同执行的动作编写服务。
2. 在 `app/builtins.ts` 导入并注册游戏定义。检查别名和正则是否与已有指令冲突，更新总帮助和本游戏帮助。
3. 需要对外开放时，在 `expose/contracts.ts` 声明游戏，在 `expose/index.ts` 注册操作。保留已有协议名与参数。
4. 核对新增路由后更新 `scripts/game-routes.json`。每项依次记录游戏标识、分组别名和快捷正则，顺序与注册一致。
5. 运行 `yarn test`。它会重新构建并执行游戏冒烟、AlemonJS 事件派发、JSXP 出图和五子棋模拟对手回归。测试用本地消息适配环境，不会发送到真实群聊。
