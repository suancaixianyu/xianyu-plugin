import { sendText } from "@src/infrastructure/platform/card";
const url = "https://suancaixianyu.cn/MapEditor.html";
export default async (event) =>
  sendText(event, `旧版关卡制作工具\n${url}\n暂不支持保存自定义关卡。`, [
    [
      ["制作工具", url],
      ["返回", "/推箱子帮助"],
    ],
  ]);
