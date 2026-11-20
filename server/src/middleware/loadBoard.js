import { NotFoundError } from "../errors/errors.js";
import Board from "../models/Board.js";

const loadBoard = async (req, res, next) => {
  const board = await Board.findOne({
    _id: req.params.boardId,
    team: req.team._id,
  });

  if (!board) {
    throw new NotFoundError("Board not found");
  }

  req.board = board;
  next();
};

export default loadBoard;
