import { Text, useMessage } from "alemonjs";

// src/features/sokoban/handlers/tool.ts
var tool_default = async (event) => {
	const [message] = useMessage(event);
	await message.send(format(Text([
		"旧版关卡制作工具：",
		"https://suancaixianyu.cn/MapEditor.html",
		"新版暂未接入自定义关卡保存，当前先保留工具入口。"
	].join("\n"))));
};

export { tool_default as default };