import { renderComponentIsHtmlToBuffer } from "jsxp";
import type { ComponentType } from "react";
import type { Card, Rows } from "../platform/card";

export async function renderBoard<P extends Record<string, unknown>>(
  component: ComponentType<P>,
  props: P,
  rows: Rows,
  caption?: string,
  fallback?: string,
): Promise<Card> {
  let image: Buffer | false = false;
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
    fallback:
      fallback ?? [caption, "图片加载失败", ...rows.flat().map(([, cmd]) => cmd)].filter(Boolean).join("\n"),
  };
}
