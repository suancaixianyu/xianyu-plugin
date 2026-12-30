import { renderComponentIsHtmlToBuffer } from "jsxp";

// src/infrastructure/render/board.ts
async function renderBoard(component, props, rows, caption, fallback) {
	let image = false;
	try {
		const buffer = await renderComponentIsHtmlToBuffer(component, props);
		if (Buffer.isBuffer(buffer) && buffer.length) image = buffer;
	} catch (error) {
		console.warn("[xianyu] 卡片渲染失败", error);
	}
	return {
		image,
		rows,
		caption,
		fallback: fallback ?? [
			caption,
			"图片加载失败",
			...rows.flat().map(([, cmd]) => cmd)
		].filter(Boolean).join("\n")
	};
}

export { renderBoard };