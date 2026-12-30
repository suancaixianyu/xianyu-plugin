import React from "react";
import { sokobanLevelCount } from "@src/features/sokoban/domain/game";
import GameHelp from "@src/shared/components/game-help";

export default function SokobanHelp() {
  return (
    <GameHelp
      id="sokoban"
      badge="关卡解谜"
      subtitle={`共 ${sokobanLevelCount} 关。推动箱子到目标点，支持连续移动和撤回一步。`}
      commands={[
        { name: "开始游戏", desc: "从默认关卡开始推箱子。", use: "/推箱子" },
        { name: "指定关卡", desc: "直接进入指定关卡编号。", use: "/推箱子3" },
        { name: "移动角色", desc: "用 w、a、s、d 表示上、左、下、右，可一次输入多步。", use: "/移动 wasd" },
        { name: "短移动", desc: "游戏激活后可直接发送方向序列。", use: "/wasd" },
        { name: "撤回一步", desc: "回到上一步棋盘状态。", use: "/撤回" },
        { name: "关卡列表", desc: "每页 6 关，发送 /推箱子关卡列表 2 翻页。", use: "/推箱子关卡列表" },
        { name: "结束游戏", desc: "清理当前推箱子进度。", use: "/结束推箱子" },
      ]}
      flow={[
        "发送 /推箱子 或指定关卡开始。",
        "用 /wasd 推动箱子到目标点。",
        "通关后会自动进入下一关，全部完成后结束。",
      ]}
      tips={[
        "方向可连续输入，例如 /wwaassdd。",
        "/撤回 只回退一步。",
        "卡住时发送 /重新开始推箱子，确认后重置本关。",
      ]}
    />
  );
}
