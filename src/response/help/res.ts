import { renderComponentIsHtmlToBuffer } from "jsxp";
import { Text, Image, useMessage } from "alemonjs";
import Help from "@src/shared/components/help";

export default async (event) => {
  const [message] = useMessage(event);
  const img = await renderComponentIsHtmlToBuffer(Help, {});

  if (typeof img !== "boolean") {
    await message.send(format(Image(img)));
    return;
  }

  await message.send(format(Text("图片加载失败")));
};
