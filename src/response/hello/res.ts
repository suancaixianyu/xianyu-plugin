import { sendText } from "@src/infrastructure/platform/card";
export default async (event) => sendText(event, "你好", [[["游戏大厅", "/咸鱼帮助"]]]);
