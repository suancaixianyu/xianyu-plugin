# 游戏对外接口

插件通过 AlemonJS `Expose` 提供 `xianyu-game-v1` 服务。使用 `Expose.create().list("xianyu-game-v1")` 获取服务，再调用对应 action。`status` 返回可用游戏。

| 游戏 | 快照 | 开始 | 操作 | 退出 |
| --- | --- | --- | --- | --- |
| 扫雷 | `minesweeperSnapshot` | `minesweeperStart` | `minesweeperAction` | `minesweeperExit` |
| 五子棋 | `gobangSnapshot` | 聊天指令 | `gobangMove` | 聊天指令 |
| 24 点 | `points24Snapshot` | `points24Start` | `points24Action` | `points24Exit` |
| 推箱子 | `sokobanSnapshot` | `sokobanStart` | `sokobanAction` | `sokobanExit` |
| 中国象棋 | `chineseChessSnapshot` | `chineseChessStart` | `chineseChessAction` | `chineseChessExit` |
| 斗兽棋 | `animalChessSnapshot` | `animalChessStart` | `animalChessAction` | `animalChessExit` |

所有 action 接受 `guid`。除五子棋外，建议在开始、操作和退出时始终传入包含 `UserId` 的宿主会话 `session`。单人游戏还使用 `IsPrivate`、`ChannelId`、`GuildId` 或 `SpaceId` 定位玩家作用域。快照在没有对局时返回 `null`。失败的操作返回 `{ ok: false, error }`。

调用示例：

```ts
const input = {
  guid: event.guid,
  session: {
    UserId: event.UserId,
    IsPrivate: event.IsPrivate,
    ChannelId: event.ChannelId,
    GuildId: event.GuildId,
    SpaceId: event.SpaceId,
  },
};
await service.invoke("sokobanStart", { ...input, level: 1 });
await service.invoke("sokobanAction", { ...input, operation: "move", directions: "wasd" });
await service.invoke("sokobanSnapshot", { guid: event.guid });
```

- 扫雷支持简单、中等、困难三档。操作传入 `operation` 和 `cells`，例如 `{ "operation": "mark", "cells": ["A1"] }`。快照只展示可见信息。
- 五子棋对手通过 `xianyu-game-agent-v1` 提供 `describe` 与 `takeTurn`。收到回合令牌后，调用 `gobangMove` 并传入 `guid`、`token`、`row` 和 `col`。行列从 1 开始，玩家输入的横坐标对应 `col`，纵坐标对应 `row`。令牌只对发起该回合的房间有效。
- 24 点：`points24Action` 传 `expression`，使用抽到的四张牌各一次，计算结果为 24 时结束该局。
- 推箱子：`sokobanStart` 的 `level` 从 1 开始；`sokobanAction` 的 `operation` 为 `move` 或 `undo`，移动时传 `directions`（`wasd`）。通关后按原玩法自动进入下一关。
- 中国象棋：`chineseChessStart` 由首位玩家发起、第二位玩家加入；`chineseChessAction` 的 `move` 支持 `A1 A2` 或棋谱写法。快照中的棋盘按 `board[row][col]` 排列，坐标为 `A1` 至 `J9`。
- 斗兽棋：同样需要两位玩家开始；`animalChessAction` 的 `move` 如 `A0 B0`。快照中的棋盘按 `board[row][col]` 排列，坐标为 `A0` 至 `I6`。

中国象棋和斗兽棋的操作只允许轮到的参与者执行，结束只允许参与者执行。棋类对局结束后可用快照读取最终棋盘，退出接口会移除对局。
