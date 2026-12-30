// src/features/points24/handlers/compact.ts
var compact_default = async (event) => {
	const match = String(event.MessageText ?? "").trim().match(/^(?:[!！/#＃]\s*)?(24点解|24点答|24点答题)\s+(.+)$/i);
	if (!match) return;
	const [, command, expression] = match;
	event.MessageText = `${command} ${expression}`.trim();
	await (await import("./answer.js")).default(event);
	return false;
};

export { compact_default as default };