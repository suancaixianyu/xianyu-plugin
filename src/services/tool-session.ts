import type { ScopedEvent } from "@src/shared/types";
export type ToolInput = { guid?: string; session?: ScopedEvent };
const singleScopes = new Map<string, ScopedEvent>();
const singleKey = (guid: string, game: string) => `${guid}:${game}`;

export const identity = (input: ToolInput) => {
  const guid = String(input.guid ?? "").trim();
  const userId = String(input.session?.UserId ?? "").trim();
  if (!guid || !userId) return { error: "需要当前会话的 guid 和 session.UserId" } as const;
  return { guid, event: { ...input.session, guid, UserId: userId } as ScopedEvent };
};

export const singleSession = (input: ToolInput, game: string) => {
  const guid = String(input.guid ?? "").trim();
  if (!guid) return { error: "当前会话缺少 guid" } as const;
  if (input.session?.UserId) {
    return { guid, event: { ...input.session, guid } as ScopedEvent };
  }
  const event = singleScopes.get(singleKey(guid, game));
  return event ? { guid, event } : { error: "缺少玩家作用域，请提供 session.UserId" } as const;
};

export const bindSingleGameSession = (guid: string | undefined, game: string, event: ScopedEvent) => {
  const safeGuid = String(guid ?? "").trim();
  if (safeGuid) singleScopes.set(singleKey(safeGuid, game), { ...event, guid: safeGuid });
};
export const unbindSingleGameSession = (guid: string | undefined, game: string) => {
  singleScopes.delete(singleKey(String(guid ?? "").trim(), game));
};

export const clearToolSessions = () => singleScopes.clear();
