export const queryKeys = {
  // Query keys mirror the data hierarchy: teams -> boards -> columns -> cards.
  teams: (userId) => ["teams", userId],
  boards: (userId, teamId) => [...queryKeys.teams(userId), "boards", teamId],
  board: (userId, teamId, boardId) => [
    ...queryKeys.boards(userId, teamId),
    "board",
    boardId,
  ],
  columns: (userId, teamId, boardId) => [
    ...queryKeys.board(userId, teamId, boardId),
    "columns",
  ],
  cards: (userId, teamId, boardId, columnId) => [
    ...queryKeys.columns(userId, teamId, boardId),
    columnId,
    "cards",
  ],
};
