import { StatusCodes } from "http-status-codes";
import { NotFoundError } from "../errors/errors.js";
import Board from "../models/Board.js";

export const createBoard = async (req, res) => {
  const name = req.body.name?.trim();

  const board = await Board.create({
    name,
    team: req.params.teamId,
    createdBy: req.user.id,
  });

  res.status(StatusCodes.CREATED).json({ board });
};

export const getAllBoards = async (req, res) => {
  const boards = await Board.find({ team: req.params.teamId }).sort({
    createdAt: -1,
  });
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
  const board = await Board.findOneAndDelete({
    _id: req.params.boardId,
    team: req.params.teamId,
  });

  if (!board) {
    throw new NotFoundError("Board not found");
  }

  res.status(StatusCodes.NO_CONTENT).end();
};
