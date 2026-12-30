import { lifecycle } from "./app/lifecycle.js";
import { xianyuGameExpose } from "./expose/index.js";
import router_default from "./router.js";
import { defineChildren } from "alemonjs";

// src/index.ts
var src_default = defineChildren({
	register() {
		return {
			responseRouter: router_default,
			expose: xianyuGameExpose
		};
	},
	...lifecycle
});

export { src_default as default };