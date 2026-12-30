import { sendText } from "../../infrastructure/platform/card.js";

// src/response/hello/res.ts
var res_default = async (event) => sendText(event, "你好", [[["游戏大厅", "/咸鱼帮助"]]]);

export { res_default as default };