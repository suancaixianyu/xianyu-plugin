import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// src/infrastructure/storage/opponents.ts
const settingsPath = resolve(dirname(fileURLToPath(import.meta.url)), "../../../data/ai-opponents.json");
function createOpponentStore(path) {
	let settings = /* @__PURE__ */ new Map();
	let loading;
	let writes = Promise.resolve();
	async function load() {
		try {
			const values = JSON.parse(await readFile(path, "utf8"));
			for (const [guid, opponent] of Object.entries(values)) if (guid && typeof opponent === "string" && opponent) settings.set(guid, opponent);
		} catch (error) {
			if (error?.code !== "ENOENT") throw error;
		}
	}
	function ready() {
		return loading ??= load().catch((error) => {
			loading = void 0;
			throw error;
		});
	}
	async function getSelectedOpponent(guid) {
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
	async function setSelectedOpponent(guid, opponentId) {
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
		writes = task.catch(() => {});
		return task;
	}
	return {
		getSelectedOpponent,
		setSelectedOpponent
	};
}
const { getSelectedOpponent, setSelectedOpponent } = createOpponentStore(settingsPath);

export { createOpponentStore, getSelectedOpponent, setSelectedOpponent };