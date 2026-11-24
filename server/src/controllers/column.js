import { StatusCodes } from "http-status-codes";
import { BadRequestError, NotFoundError } from "../errors/errors.js";
import Card from "../models/Card.js";
import Column from "../models/Column.js";

export const createColumn = async (req, res) => {
  const lastColumn = await Column.findOne({ board: req.board._id }).sort(
    "-position",
  );

  const column = await Column.create({
    name: req.body.name,
    board: req.board._id,
    position: lastColumn ? lastColumn.position + 1000 : 1000,
  });

  res.status(StatusCodes.CREATED).json({ column });
};

export const getColumns = async (req, res) => {
  const columns = await Column.find({ board: req.board._id }).sort("position");

  res.status(StatusCodes.OK).json({ columns });
};

export const renameColumn = async (req, res) => {
  const column = await Column.findOneAndUpdate(
    { _id: req.params.columnId, board: req.board._id },
    { name: req.body.name },
    { new: true, runValidators: true },
  );

  if (!column) {
    throw new NotFoundError("Column not found");
  }

  res.status(StatusCodes.OK).json({ column });
};

export const deleteColumn = async (req, res) => {
  const column = await Column.findOneAndDelete({
    _id: req.params.columnId,
    board: req.board._id,
  });

  if (!column) {
    throw new NotFoundError("Column not found");
  }

  await Card.deleteMany({ column: column._id });

  res.status(StatusCodes.NO_CONTENT).end();
};

export const reorderColumn = async (req, res) => {
  const { columnId } = req.params;
  const { prevColId, nextColId } = req.body;

  if (!prevColId && !nextColId)
    throw new BadRequestError("At least one neighboring column is required");
  if (prevColId === columnId || nextColId === columnId)
    throw new BadRequestError("A column cannot be its own neighbor");
  if (prevColId && prevColId === nextColId)
    throw new BadRequestError("Neighbors must be different columns");

  const column = await Column.findOne({ _id: columnId, board: req.board._id });
  if (!column) throw new NotFoundError("Column not found");

  const [prevCol, nextCol] = await Promise.all([
    prevColId ? Column.findOne({ _id: prevColId, board: req.board._id }) : null,
    nextColId ? Column.findOne({ _id: nextColId, board: req.board._id }) : null,
  ]);
  if ((prevColId && !prevCol) || (nextColId && !nextCol))
    throw new BadRequestError("Invalid neighbor");

  let position;
  if (prevCol && nextCol) position = (prevCol.position + nextCol.position) / 2;
  else if (nextCol) position = nextCol.position / 2;
  else position = prevCol.position + 1000;

  column.position = position;
  await column.save();
  res.status(StatusCodes.OK).json({ column });
};

export const createCard = async (req, res) => {
  const column = await Column.findOne({
    _id: req.params.columnId,
    board: req.board._id,
  });
  if (!column) throw new NotFoundError("Column not found");

  const lastCard = await Card.findOne({
    board: req.board._id,
    column: req.params.columnId,
  }).sort("-position");

  const card = await Card.create({
    title: req.body.title,
    description: req.body.description,
    board: req.board._id,
    column: column._id,
    position: lastCard ? lastCard.position + 1000 : 1000,
    createdBy: req.user.id,
  });

  res.status(StatusCodes.CREATED).json({ card });
};

export const getCards = async (req, res) => {
  const column = await Column.findOne({
    _id: req.params.columnId,
    board: req.board._id,
  });
  if (!column) throw new NotFoundError("Column not found");

  const cards = await Card.find({ column: column._id }).sort("position");
  res.status(StatusCodes.OK).json({ cards });
};
