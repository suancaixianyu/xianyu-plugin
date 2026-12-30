import { Expose } from "alemonjs";
import { availableGames, XIANYU_GAME_PROTOCOL, XIANYU_GAME_AGENT_PROTOCOL } from "@src/expose/contracts";
import { getSelectedOpponent } from "@src/infrastructure/storage/opponents";
export { getSelectedOpponent, setSelectedOpponent } from "@src/infrastructure/storage/opponents";

type AgentDescriptor = {
  id: string;
  name: string;
  ready?: boolean;
  games?: string[];
  reason?: string;
};

type AgentEntry = {
  descriptor: AgentDescriptor;
  invoke: (action: string, value?: unknown) => unknown;
};

const listAgents = async (guid?: string): Promise<AgentEntry[]> => {
  const expose = Expose.create();
  const providers = expose.list(XIANYU_GAME_AGENT_PROTOCOL);
  const entries = await Promise.all(
    providers.map(async (provider) => {
      try {
        const descriptor = (await provider.invoke("describe", { guid })) as AgentDescriptor;
        if (!descriptor?.id || !descriptor?.name) return null;
        return { descriptor, invoke: provider.invoke };
      } catch {
        return null;
      }
    })
  );
  return entries.filter((entry): entry is AgentEntry => Boolean(entry));
};

export const findAgent = async (id: string, guid?: string) =>
  (await listAgents(guid)).find((entry) => entry.descriptor.id === id) ?? null;

export const getGameHubStatus = async (guid?: string) => {
  const selectedOpponent = await getSelectedOpponent(guid);
  const agents = await listAgents(guid);
  const selected = agents.find((agent) => agent.descriptor.id === selectedOpponent);
  return {
    protocol: XIANYU_GAME_PROTOCOL,
    guid: String(guid ?? "").trim() || undefined,
    games: availableGames,
    selectedOpponent: selectedOpponent || "builtin",
    selectedAvailable: selectedOpponent ? Boolean(selected?.descriptor.ready) : true,
    agents: agents.map((agent) => agent.descriptor),
  };
};
