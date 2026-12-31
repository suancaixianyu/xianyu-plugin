import { gameSession } from "@src/services/game-session";

export default async (event, next) => {
  const rewritten = gameSession.rewriteActiveCommand(event);

  if (rewritten) {
    event.MessageText = "/" + rewritten;
  }

  if (typeof next === "function") {
    await next();
  }
};
