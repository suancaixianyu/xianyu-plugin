import { randomUUID } from "node:crypto";
import { gamePools } from "./game-pools";
import { boardRooms } from "./game-room";
import { sendText, type CardEvent } from "@src/infrastructure/platform/card";
import { games, type GameId } from "@src/shared/games";

type Request = {
  id: GameId;
  level?: number;
  target: WeakRef<object>;
  status?: string;
  expires: number;
  token: string;
};
const pending = new Map<string, Request>();
const scope = (event: CardEvent) =>
  JSON.stringify([event.Platform, gamePools.getScopeKey(event), boardRooms.getScopeKey(event)]);
export const clearConfirmations = () => pending.clear();
export function requestConfirmation(event: CardEvent, id: GameId, level?: number) {
  const room = boardRooms.getRoom(event, id);
  const target = room ?? gamePools.getGame<object>(event, id);
  if (!target || (room && !room.players[String(event.UserId)]))
    return sendText(event, "没有可操作的本人对局。");
  const now = Date.now();
  for (const [key, item] of pending) if (item.expires <= now) pending.delete(key);
  const token = randomUUID().slice(0, 8);
  pending.set(scope(event), {
    id,
    level,
    target: new WeakRef(target),
    status: room?.status,
    expires: now + 60000,
    token,
  });
  const action = level
    ? `重置进度并开始推箱子第 ${level} 关`
    : room?.status === "playing"
      ? `认输并结束${games[id].name}`
      : `结束${games[id].name}`;
  const text = `确定要${action}吗？`;
  return sendText(
    event,
    event.Platform === "qq-bot" ? text : `${text}\n/确认操作 ${token}\n/取消操作 ${token}`,
    [
      [
        ["确认", `/确认操作 ${token}`],
        ["取消", `/取消操作 ${token}`],
      ],
    ],
  );
}
export function consumeConfirmation(event: CardEvent, token: string) {
  const key = scope(event);
  const item = pending.get(key);
  if (!item || item.token !== token) return;
  pending.delete(key);
  const room = boardRooms.getRoom(event, item.id);
  const target = room ?? gamePools.getGame(event, item.id);
  if (target && item.expires > Date.now() && target === item.target.deref() && room?.status === item.status)
    return item;
}
