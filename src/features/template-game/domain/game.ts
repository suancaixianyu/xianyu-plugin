// Scaffold only: this file is a copy template for future games and is not auto-registered.
export const TEMPLATE_GAME = "template-game" as const;

export interface TemplateGameState {
  step: number;
  startedAt: number;
  lastInput: string | null;
  status: "idle" | "playing" | "finished";
}
