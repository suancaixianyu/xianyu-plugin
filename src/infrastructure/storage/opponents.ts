import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
type OpponentSettings = Record<string, string>;

const settingsPath = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../../../data/ai-opponents.json"
);
const opponentSettings = new Map<string, string>();
let settingsLoaded = false;

const loadSettings = async () => {
  if (settingsLoaded) return;
  settingsLoaded = true;
  try {
    const raw = await readFile(settingsPath, "utf8");
    const values = JSON.parse(raw) as OpponentSettings;
    for (const [guid, opponent] of Object.entries(values)) {
      if (guid && typeof opponent === "string" && opponent) {
        opponentSettings.set(guid, opponent);
      }
    }
  } catch (error: any) {
    if (error?.code !== "ENOENT") {
      console.warn("[xianyu-game] 读取 AI 对手配置失败，将使用内存配置", error);
    }
  }
};

const persistSettings = async () => {
  await mkdir(dirname(settingsPath), { recursive: true });
  const tempPath = `${settingsPath}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(
    tempPath,
    JSON.stringify(Object.fromEntries(opponentSettings), null, 2),
    "utf8"
  );
  await rename(tempPath, settingsPath);
};

export const getSelectedOpponent = async (guid?: string) => {
  const safeGuid = String(guid ?? "").trim();
  if (!safeGuid) return "";
  await loadSettings();
  return opponentSettings.get(safeGuid) ?? "";
};

export const setSelectedOpponent = async (guid: string, opponentId?: string) => {
  const safeGuid = String(guid ?? "").trim();
  if (!safeGuid) throw new Error("当前会话缺少 guid，无法设置 AI 对手");
  await loadSettings();
  if (opponentId) {
    opponentSettings.set(safeGuid, opponentId);
  } else {
    opponentSettings.delete(safeGuid);
  }
  await persistSettings();
};
