import { Format, ResultCode, useMessage } from "alemonjs";

export type Button = readonly [
  label: string,
  command: `/${string}` | `https://${string}`,
  autoEnter?: boolean,
];
export type Rows = Button[][];
export type CardEvent = NonNullable<Parameters<typeof useMessage>[0]>;
export interface Card {
  image?: Buffer | false;
  caption?: string;
  fallback: string;
  rows: Rows;
}

export function layout(rows: Rows) {
  const seen = new Set<string>();
  const result: Rows = [];
  for (const row of rows) {
    let current: Button[] = [];
    let width = 0;
    for (const button of row) {
      const [label, command] = button;
      if (!command.trim() || seen.has(command)) continue;
      seen.add(command);
      const size = Array.from(label).length;
      if (current.length && (current.length === 5 || width + size > 9)) {
        result.push(current);
        current = [];
        width = 0;
      }
      current.push(button);
      width += size;
    }
    if (current.length) result.push(current);
  }
  if (result.length > 5) throw new RangeError("按钮超过五行，请拆分菜单");
  return result;
}

export async function sendCard(event: CardEvent, card: Card) {
  const [message] = useMessage(event);
  const rows = layout(card.rows);
  const qq = event.Platform === "qq-bot";
  const image = Buffer.isBuffer(card.image) && card.image.length ? card.image : undefined;
  const deliver = (picture: boolean, buttons: boolean) => {
    const format = Format.create();
    if (picture && image) {
      if (card.caption) format.addText(card.caption);
      format.addImage(image);
    } else {
      format.addText(card.fallback);
    }
    if (buttons && rows.length) {
      const group = Format.createButtonGroup();
      rows.forEach((row, index) => {
        group.addRow();
        for (const [label, command, autoEnter = true] of row) {
          group.addButton(label, command, {
            type: command.startsWith("https://") ? "link" : "command",
            autoEnter,
            style: index === 0 ? "blue" : "gray",
            rawData: {},
          });
        }
      });
      format.addButtonGroup(group);
    } else if (qq && picture && rows.length) {
      format.addText(
        "\n" +
          rows
            .flat()
            .map(([, command]) => command)
            .join("\n"),
      );
    }
    return message.send({ format, replyId: event.MessageId });
  };
  const result = await deliver(!!image, qq);
  if (!qq || result?.length !== 1) return;
  const rejected = (r: (typeof result)[number]) =>
    r.code !== ResultCode.Ok &&
    (r.media?.stage === "prepare" ||
      (r.media && "rejectedBeforeDelivery" in r.media && r.media.rejectedBeforeDelivery === true) ||
      r.message === "媒体上传失败");
  if (!rejected(result[0])) return;
  // 超时、部分投递和未知回执不补发。组合被拒时优先保留图片和可复制指令。
  if (
    image &&
    rows.length &&
    ["MESSAGE_COMBINATION_UNSUPPORTED", "MEDIA_QUOTA_EXCEEDED", "MEDIA_USAGE_UNSUPPORTED"].includes(
      result[0].media?.reason ?? "",
    )
  ) {
    const retry = await deliver(true, false);
    if (retry?.length !== 1 || !rejected(retry[0])) return;
  }
  if (!image && rows.length) {
    const format = Format.create();
    format.addText([card.fallback, ...rows.flat().map(([, command]) => command)].join("\n"));
    await message.send({ format, replyId: event.MessageId });
    return;
  }
  await deliver(false, false);
}

export function sendText(event: CardEvent, text: string, rows: Rows = []) {
  return sendCard(event, { fallback: text, rows });
}
