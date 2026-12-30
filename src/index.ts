import { defineChildren } from "alemonjs";
import { lifecycle } from "./app/lifecycle";
import { xianyuGameExpose } from "./expose";
import response from "./router";

export default defineChildren({
  register() {
    return { responseRouter: response, expose: xianyuGameExpose };
  },
  ...lifecycle,
});
