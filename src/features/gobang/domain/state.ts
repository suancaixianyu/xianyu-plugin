import type { BoardRoom } from "@src/services/game-room";


export const GOBANG_GAME = "gobang" as const;
export const GOBANG_SIZE = 17;
export const GOBANG_AI_USER_ID = "__gobang_ai__";
export const GOBANG_AGENT_USER_ID = "__gobang_agent__";

export type GobangCell = "-" | "X" | "O";
export type GobangTeam = "黑" | "白";
export type GobangMode = "ai" | "agent" | "versus";

export interface GobangPoint {
  row: number;
  col: number;
}

export interface GobangState {
  board: GobangCell[][];
  mode: GobangMode;
  current: GobangTeam;
  moveCount: number;
  lastMove?: GobangPoint;
}

export interface GobangPlayerMeta {
  symbol: Exclude<GobangCell, "-">;
}

export type GobangRoom = BoardRoom<GobangState, GobangPlayerMeta>;

const teamSymbols: Record<GobangTeam, Exclude<GobangCell, "-">> = {
  黑: "X",
  白: "O",
};

export const createGobangBoard = () =>
  Array.from({ length: GOBANG_SIZE }, () => Array<GobangCell>(GOBANG_SIZE).fill("-"));

export const cloneGobangState = (state: GobangState): GobangState => ({
  board: state.board.map((row) => [...row]),
  mode: state.mode,
  current: state.current,
  moveCount: state.moveCount,
  lastMove: state.lastMove ? { ...state.lastMove } : undefined,
});

export const createGobangRoom = (mode: GobangMode = "ai"): GobangRoom => {
  const state: GobangState = {
    board: createGobangBoard(),
    mode,
    current: "黑",
    moveCount: 0,
  };
  const now = Date.now();

  return {
    game: GOBANG_GAME,
    status: mode === "versus" ? "waiting" : "playing",
    players: {},
    state,
    history: [cloneGobangState(state)],
    turn: "黑",
    createdAt: now,
    updatedAt: now,
  };
};

export const getGobangPlayerTeam = (room: GobangRoom, userId: string) => {
  return room.players[userId]?.team as GobangTeam | undefined;
};

export const getGobangTeamSymbol = (team: GobangTeam) => teamSymbols[team];

export const isGobangBoardFull = (board: GobangCell[][]) =>
  board.every((row) => row.every((cell) => cell !== "-"));

export const placeGobangMove = (room: GobangRoom, team: GobangTeam, point: GobangPoint) => {
  const symbol = getGobangTeamSymbol(team);

  room.history.push(cloneGobangState(room.state));
  room.state.board[point.row][point.col] = symbol;
  room.state.lastMove = point;
  room.state.moveCount += 1;
  room.state.current = team === "黑" ? "白" : "黑";
  room.turn = room.state.current;
};
