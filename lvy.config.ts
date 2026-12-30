import { defineConfig } from "lvyjs";
import postcss from "lvyjs-plugin-postcss";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  alias: {
    entries: [{ find: "@src", replacement: join(__dirname, "src") }],
  },
  assets: {
    filter: /\.(png|jpg|jpeg|gif|svg|webp|ico|yaml|txt|ttf|md)$/,
  },
  plugins: [postcss()],
  watch: ["src/**/*.{ts,tsx,js,jsx,json,html}", "app.ts"],
});
