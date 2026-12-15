import Board from "../models/Board.js";

// Board-content mutations call this helper to refresh the board timestamp.
const touchBoard = (boardId) =>
  Board.updateOne({ _id: boardId }, { $set: { updatedAt: new Date() } });

export default touchBoard;
