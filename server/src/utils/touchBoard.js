import Board from "../models/Board.js";

// Content mutations touch the board timestamp so team board summaries reflect
// the latest column/card activity.
const touchBoard = (boardId) =>
  Board.updateOne({ _id: boardId }, { $set: { updatedAt: new Date() } });

export default touchBoard;
