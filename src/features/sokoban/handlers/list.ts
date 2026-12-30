import { Text, useMessage } from "alemonjs";
import { sokobanLevelCount } from "@src/features/sokoban/domain/game";

export default async (event) => {
  const [message] = useMessage(event);
  const levels = Array.from({ length: sokobanLevelCount }, (_, index) => {
    return `/推箱子${index + 1}　原版关卡`;
  });

  await message.send(format(Text(["推箱子关卡列表：", ...levels].join("\n"))));
};
