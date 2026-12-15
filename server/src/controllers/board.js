import { StatusCodes } from "http-status-codes";
import { NotFoundError } from "../errors/errors.js";
import Board from "../models/Board.js";
import Card from "../models/Card.js";
import Column from "../models/Column.js";
import touchTeam from "../utils/touchTeam.js";

export const createBoard = async (req, res) => {
  const board = await Board.create({
    name: req.body.name,
    team: req.params.teamId,
    createdBy: req.user.id,
  });
  await touchTeam(req.params.teamId);

  res.status(StatusCodes.CREATED).json({ board });
};

export const getAllBoards = async (req, res) => {
  const boards = await Board.find({ team: req.params.teamId }).sort(
    "-updatedAt",
  );
  res.status(StatusCodes.OK).json({ boards });
};

export const getSingleBoard = async (req, res) => {
  const board = await Board.findOne({
    _id: req.params.boardId,
    team: req.params.teamId,
  });

  if (!board) {
    throw new NotFoundError("Board not found");
  }

  res.status(StatusCodes.OK).json({ board });
};

export const deleteBoard = async (req, res) => {
  // Cascade cleanup keeps orphaned cards and columns from surviving board
  // deletion.
  const board = await Board.findOne({
    _id: req.params.boardId,
    team: req.params.teamId,
  });
  if (!board) throw new NotFoundError("Board not found");

  await Card.deleteMany({ board: board._id });
  await Column.deleteMany({ board: board._id });
  await board.deleteOne();
  await touchTeam(req.params.teamId);

  res.status(StatusCodes.NO_CONTENT).end();
};
