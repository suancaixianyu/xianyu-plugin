// src/features/template-game/handlers/compact.ts
var compact_default = async (event) => {
	const match = String(event.MessageText ?? "").trim().match(/^(?:[!！/#＃]\s*)?(示例操作|示例结束操作)\s*(.+)?$/);
	if (!match) return;
	const [, command, rest = ""] = match;
	event.MessageText = `${command} ${rest}`.trim();
	if (command === "示例结束操作") {
		await (await import("./exit.js")).default(event);
		return false;
	}
	await (await import("./action.js")).default(event);
	return false;
};

export { compact_default as default };