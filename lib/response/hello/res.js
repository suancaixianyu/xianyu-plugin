import { Text, useMessage } from "alemonjs";

// src/response/hello/res.ts
var res_default = async (event) => {
	const [message] = useMessage(event);
	await message.send(format(Text("你好")));
};

export { res_default as default };