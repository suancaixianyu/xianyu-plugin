import { sokobanLevelCount } from "../domain/game.js";
import { Text, useMessage } from "alemonjs";

// src/features/sokoban/handlers/list.ts
var list_default = async (event) => {
	const [message] = useMessage(event);
	const levels = Array.from({ length: sokobanLevelCount }, (_, index) => {
		return `/推箱子${index + 1}　原版关卡`;
	});
	await message.send(format(Text(["推箱子关卡列表：", ...levels].join("\n"))));
};

export { list_default as default };