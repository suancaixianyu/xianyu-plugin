import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const settingsPath = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../../../data/ai-opponents.json"
);

export function createOpponentStore(path: string) {
  let settings = new Map<string, string>();
  let loading: Promise<void> | undefined;
  let writes = Promise.resolve();

  async function load() {
    try {
      const values = JSON.parse(await readFile(path, "utf8"));
      for (const [guid, opponent] of Object.entries(values)) {
        if (guid && typeof opponent === "string" && opponent) settings.set(guid, opponent);
      }
    } catch (error: any) {
      if (error?.code !== "ENOENT") throw error;
    }
  }

  function ready() {
    return loading ??= load().catch((error) => {
      loading = undefined;
      throw error;
    });
  }

  async function getSelectedOpponent(guid?: string) {
    const key = String(guid ?? "").trim();
    if (!key) return "";
    try {
      await ready();
      await writes;
    } catch (error) {
      console.warn("[xianyu-game] 读取 AI 对手配置失败，将使用内存配置", error);
    }
    return settings.get(key) ?? "";
  }

  async function setSelectedOpponent(guid: string, opponentId?: string) {
    const key = String(guid ?? "").trim();
    if (!key) throw new Error("当前会话缺少 guid，无法设置 AI 对手");
    const task = writes.then(async () => {
      await ready();
      const next = new Map(settings);
      if (opponentId) next.set(key, opponentId);
      else next.delete(key);

      await mkdir(dirname(path), { recursive: true });
      const temp = `${path}.${randomUUID()}.tmp`;
      try {
        await writeFile(temp, JSON.stringify(Object.fromEntries(next), null, 2), "utf8");
        await rename(temp, path);
        settings = next;
      } catch (error) {
        await rm(temp, { force: true });
        throw error;
      }
    });
    // 当前调用仍收到错误，后续保存可继续执行。
    writes = task.catch(() => {});
    return task;
  }

  return { getSelectedOpponent, setSelectedOpponent };
}

export const { getSelectedOpponent, setSelectedOpponent } = createOpponentStore(settingsPath);
