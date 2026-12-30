import { XIANYU_GAME_AGENT_PROTOCOL, XIANYU_GAME_PROTOCOL, availableGames } from "../expose/contracts.js";
import { getSelectedOpponent, setSelectedOpponent } from "../infrastructure/storage/opponents.js";
import { Expose } from "alemonjs";

// src/services/game-agent.ts
const listAgents = async (guid) => {
	const providers = Expose.create().list(XIANYU_GAME_AGENT_PROTOCOL);
	return (await Promise.all(providers.map(async (provider) => {
		try {
			const descriptor = await provider.invoke("describe", { guid });
			if (!descriptor?.id || !descriptor?.name) return null;
			return {
				descriptor,
				invoke: provider.invoke
			};
		} catch {
			return null;
		}
	}))).filter((entry) => Boolean(entry));
};
const findAgent = async (id, guid) => (await listAgents(guid)).find((entry) => entry.descriptor.id === id) ?? null;
const getGameHubStatus = async (guid) => {
	const selectedOpponent = await getSelectedOpponent(guid);
	const agents = await listAgents(guid);
	const selected = agents.find((agent) => agent.descriptor.id === selectedOpponent);
	return {
		protocol: XIANYU_GAME_PROTOCOL,
		guid: String(guid ?? "").trim() || void 0,
		games: availableGames,
		selectedOpponent: selectedOpponent || "builtin",
		selectedAvailable: selectedOpponent ? Boolean(selected?.descriptor.ready) : true,
		agents: agents.map((agent) => agent.descriptor)
	};
};

export { findAgent, getGameHubStatus, getSelectedOpponent, setSelectedOpponent };