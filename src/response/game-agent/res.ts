import { sendText, type Button, type Rows } from "@src/infrastructure/platform/card";
import { getGameHubStatus, setSelectedOpponent } from "@src/services/game-agent";

const readArgument = (event: { __route?: { parsedArgs?: string[] }; MessageText?: string }) => {
  const routeArgs = event.__route?.parsedArgs?.join(" ").trim();
  if (routeArgs) return routeArgs;
  return String(event.MessageText ?? "")
    .replace(/^(?:[!！/#＃]\s*)?(?:xy|xianyu|咸鱼)设置AI对手\s*/i, "")
    .trim();
};

const renderStatus = (status: Awaited<ReturnType<typeof getGameHubStatus>>) => {
  const agentLines = status.agents.length
    ? status.agents.map((agent) => {
        const support = agent.games?.join("、") || "未声明游戏";
        return `- ${agent.id}（${agent.name}）：${agent.ready ? "可用" : "不可用"}，支持 ${support}${agent.reason ? `；${agent.reason}` : ""}`;
      })
    : ["- 暂无插件订阅"];
  const games = status.games.map((game) => game.name).join("、");
  return [
    `当前会话 guid：${status.guid || "未知"}`,
    `当前 AI 对手：${status.selectedOpponent === "builtin" ? "内置 AI" : status.selectedOpponent}`,
    `对手状态：${status.selectedAvailable ? "可用" : "不可用，将在新对局中回退为内置 AI"}`,
    `可用游戏：${games}`,
    "已订阅 AI：",
    ...agentLines,
    "选择对手 /xy设置AI对手 aichat\n恢复内置 /xy设置AI对手 关闭",
  ].join("\n");
};

export default async (event) => {
  const value = readArgument(event).toLowerCase();
  const guid = String(event.guid ?? "").trim();
  const after: Rows = [
    [
      ["开始五子棋", "/五子棋"],
      ["修改设置", "/xy设置AI对手"],
    ],
  ];
  if (["关闭", "close", "off", "builtin", "内置"].includes(value)) {
    await setSelectedOpponent(guid);
    return sendText(event, "已为当前会话恢复内置 AI。", after);
  }
  const status = await getGameHubStatus(guid);
  const agents = status.agents.filter(
    (a) => a.ready && a.games?.includes("gobang") && /^[\w.-]+$/.test(a.id),
  );
  const rows: Rows = agents.slice(0, 4).map((a) => [
    [
      Array.from(a.name || a.id)
        .slice(0, 9)
        .join(""),
      `/xy设置AI对手 ${a.id}`,
    ] as Button,
  ]);
  rows.push([
    ["内置AI", "/xy设置AI对手 builtin"],
    ["关闭", "/xy设置AI对手 关闭"],
  ]);
  if (!value) return sendText(event, renderStatus(status), rows);
  const target = status.agents.find((agent) => agent.id.toLowerCase() === value);
  if (!target) return sendText(event, `未找到订阅的 AI 对手“${value}”。\n${renderStatus(status)}`, rows);
  if (!target.ready)
    return sendText(
      event,
      `AI 对手“${target.name}”当前不可接管：${target.reason || "未处于默认工具模式"}`,
      rows,
    );
  await setSelectedOpponent(guid, target.id);
  return sendText(event, `已为当前会话设置 AI 对手：${target.name}。新的五子棋将由它执白棋。`, after);
};
