// src/features/gobang/domain/state.ts
const GOBANG_GAME = "gobang";
const GOBANG_SIZE = 17;
const GOBANG_AI_USER_ID = "__gobang_ai__";
const GOBANG_AGENT_USER_ID = "__gobang_agent__";
const teamSymbols = {
	黑: "X",
	白: "O"
};
const createGobangBoard = () => Array.from({ length: 17 }, () => Array(17).fill("-"));
const cloneGobangState = (state) => ({
	board: state.board.map((row) => [...row]),
	mode: state.mode,
	current: state.current,
	moveCount: state.moveCount,
	lastMove: state.lastMove ? { ...state.lastMove } : void 0
});
const createGobangRoom = (mode = "ai") => {
	const state = {
		board: createGobangBoard(),
		mode,
		current: "黑",
		moveCount: 0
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
		updatedAt: now
	};
};
const getGobangPlayerTeam = (room, userId) => {
	return room.players[userId]?.team;
};
const getGobangTeamSymbol = (team) => teamSymbols[team];
const isGobangBoardFull = (board) => board.every((row) => row.every((cell) => cell !== "-"));
const placeGobangMove = (room, team, point) => {
	const symbol = getGobangTeamSymbol(team);
	room.history.push(cloneGobangState(room.state));
	room.state.board[point.row][point.col] = symbol;
	room.state.lastMove = point;
	room.state.moveCount += 1;
	room.state.current = team === "黑" ? "白" : "黑";
	room.turn = room.state.current;
};

export { GOBANG_AGENT_USER_ID, GOBANG_AI_USER_ID, GOBANG_GAME, GOBANG_SIZE, cloneGobangState, createGobangBoard, createGobangRoom, getGobangPlayerTeam, getGobangTeamSymbol, isGobangBoardFull, placeGobangMove };