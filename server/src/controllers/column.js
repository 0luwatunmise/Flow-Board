import { StatusCodes } from "http-status-codes";
import { BadRequestError, NotFoundError } from "../errors/errors.js";
import Card from "../models/Card.js";
import Column from "../models/Column.js";
import Board from "../models/Board.js";

// Content mutations touch the board timestamp so team board cards reflect
// the latest column/card activity.
const touchBoard = (boardId) =>
  Board.updateOne({ _id: boardId }, { $set: { updatedAt: new Date() } });

const renormalizeBoardColumns = async (boardId, movingColumnId) => {
  const columns = await Column.find({
    board: boardId,
    _id: { $ne: movingColumnId },
  }).sort("position _id");

  await Column.bulkWrite(
    columns.map((column, index) => ({
      updateOne: {
        filter: { _id: column._id, board: boardId },
        update: { $set: { position: (index + 1) * 1000 } },
      },
    })),
  );
};

export const createColumn = async (req, res) => {
  // New columns are appended after the current last column.
  const lastColumn = await Column.findOne({ board: req.board._id }).sort(
    "-position",
  );

  const column = await Column.create({
    name: req.body.name,
    board: req.board._id,
    position: lastColumn ? lastColumn.position + 1000 : 1000,
  });
  await touchBoard(req.board._id);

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
  await touchBoard(req.board._id);

  res.status(StatusCodes.OK).json({ column });
};

export const deleteColumn = async (req, res) => {
  // A column deletion also removes cards owned only by that column.
  const column = await Column.findOneAndDelete({
    _id: req.params.columnId,
    board: req.board._id,
  });

  if (!column) {
    throw new NotFoundError("Column not found");
  }

  await Card.deleteMany({ column: column._id });
  await touchBoard(req.board._id);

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

  let [prevCol, nextCol] = await Promise.all([
    prevColId ? Column.findOne({ _id: prevColId, board: req.board._id }) : null,
    nextColId ? Column.findOne({ _id: nextColId, board: req.board._id }) : null,
  ]);
  if ((prevColId && !prevCol) || (nextColId && !nextCol))
    throw new BadRequestError("Invalid neighbor");

  // Validate adjacency in the target order, ignoring the column being moved.
  const remainingColumns = await Column.find({
    board: req.board._id,
    _id: { $ne: column._id },
  }).sort("position _id");
  const prevIndex = prevCol
    ? remainingColumns.findIndex((item) => item._id.equals(prevCol._id))
    : -1;
  const nextIndex = nextCol
    ? remainingColumns.findIndex((item) => item._id.equals(nextCol._id))
    : -1;

  if (prevCol && nextCol && nextIndex !== prevIndex + 1)
    throw new BadRequestError("Columns must be neighboring columns");
  if (prevCol && !nextCol && prevIndex !== remainingColumns.length - 1)
    throw new BadRequestError("prevColId must be the last column");
  if (!prevCol && nextCol && nextIndex !== 0)
    throw new BadRequestError("nextColId must be the first column");

  // Renormalize when there is no usable gap, then reload updated neighbors.
  if (prevCol && nextCol && nextCol.position - prevCol.position <= 0.001) {
    await renormalizeBoardColumns(req.board._id, column._id);
    [prevCol, nextCol] = await Promise.all([
      Column.findById(prevCol._id),
      Column.findById(nextCol._id),
    ]);
  } else if (nextCol && nextCol.position <= 0.001) {
    await renormalizeBoardColumns(req.board._id, column._id);
    nextCol = await Column.findById(nextCol._id);
  }

  let position;
  if (prevCol && nextCol) position = (prevCol.position + nextCol.position) / 2;
  else if (nextCol) position = nextCol.position / 2;
  else position = prevCol.position + 1000;

  column.position = position;
  await column.save();
  await touchBoard(req.board._id);
  res.status(StatusCodes.OK).json({ column });
};

export const createCard = async (req, res) => {
  // Populate the creator response so the client can render its name/avatar
  // without a second user request.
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
    description: req.body.description,
    board: req.board._id,
    column: column._id,
    position: lastCard ? lastCard.position + 1000 : 1000,
    createdBy: req.user.id,
  });

  await touchBoard(req.board._id);
  await card.populate("createdBy", "name");
  res.status(StatusCodes.CREATED).json({ card });
};

export const getCards = async (req, res) => {
  const column = await Column.findOne({
    _id: req.params.columnId,
    board: req.board._id,
  });
  if (!column) throw new NotFoundError("Column not found");

  const cards = await Card.find({ column: column._id })
    .populate("createdBy", "name")
    .sort("position");
  res.status(StatusCodes.OK).json({ cards });
};
