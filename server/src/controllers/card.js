import { StatusCodes } from "http-status-codes";
import { BadRequestError, NotFoundError } from "../errors/errors.js";
import Card from "../models/Card.js";
import Column from "../models/Column.js";
import Board from "../models/Board.js";

// Card and card-order changes update the board timestamp for team summaries.
const touchBoard = (boardId) =>
  Board.updateOne({ _id: boardId }, { $set: { updatedAt: new Date() } });

const renormalizeColumnCards = async (columnId, movingCardId) => {
  const cards = await Card.find({
    column: columnId,
    _id: { $ne: movingCardId },
  }).sort("position _id");
  await Card.bulkWrite(
    cards.map((card, index) => ({
      updateOne: {
        filter: { _id: card._id, column: columnId },
        update: { $set: { position: (index + 1) * 1000 } },
      },
    })),
  );
};

export const updateCard = async (req, res) => {
  // Return the populated card because the existing card UI depends on
  // createdBy.name for the creator avatar.
  const card = await Card.findOneAndUpdate(
    { _id: req.params.cardId, board: req.board._id },
    { description: req.body.description },
    { new: true, runValidators: true },
  );

  if (!card) throw new NotFoundError("Card not found");
  await card.populate("createdBy", "name");
  await touchBoard(req.board._id);
  res.status(StatusCodes.OK).json({ card });
};

export const deleteCard = async (req, res) => {
  const card = await Card.findOneAndDelete({
    _id: req.params.cardId,
    board: req.board._id,
  });
  if (!card) throw new NotFoundError("Card not found");
  await touchBoard(req.board._id);
  res.status(StatusCodes.NO_CONTENT).end();
};

export const moveCard = async (req, res) => {
  const { cardId } = req.params;
  const { targetColId, prevCardId, nextCardId } = req.body;

  if (prevCardId === cardId || nextCardId === cardId)
    throw new BadRequestError("A card cannot be its own neighbor");
  if (prevCardId && prevCardId === nextCardId)
    throw new BadRequestError("Neighbors must be different cards");

  // the card and the target column must both belong to this board
  const [card, targetCol] = await Promise.all([
    Card.findOne({ _id: cardId, board: req.board._id }),
    Column.findOne({ _id: targetColId, board: req.board._id }),
  ]);
  if (!card) throw new NotFoundError("Card not found");
  if (!targetCol) throw new BadRequestError("Invalid target column");

  // neighbors must be in the TARGET column
  let [prevCard, nextCard] = await Promise.all([
    prevCardId
      ? Card.findOne({ _id: prevCardId, column: targetCol._id })
      : null,
    nextCardId
      ? Card.findOne({ _id: nextCardId, column: targetCol._id })
      : null,
  ]);
  if ((prevCardId && !prevCard) || (nextCardId && !nextCard))
    throw new BadRequestError("Invalid neighbor");

  // neighbors must actually be adjacent in the target column (ignoring the moved card)
  const others = { column: targetCol._id, _id: { $ne: card._id } };
  if (prevCard && nextCard) {
    const between = await Card.exists({
      ...others,
      position: { $gt: prevCard.position, $lt: nextCard.position },
    });
    if (prevCard.position > nextCard.position || between)
      throw new BadRequestError("Cards must be neighboring cards");
  } else if (prevCard) {
    const after = await Card.exists({
      ...others,
      position: { $gt: prevCard.position },
    });
    if (after) throw new BadRequestError("prevCardId must be the last card");
  } else if (nextCard) {
    const before = await Card.exists({
      ...others,
      position: { $lt: nextCard.position },
    });
    if (before) throw new BadRequestError("nextCardId must be the first card");
  }

  // Renormalize when either insertion gap is too small.
  if (
    prevCard &&
    nextCard &&
    Math.abs(nextCard.position - prevCard.position) <= 0.001
  ) {
    await renormalizeColumnCards(targetCol._id, card._id);

    // reload the neighbors so their positions match the database
    [prevCard, nextCard] = await Promise.all([
      Card.findById(prevCard._id),
      Card.findById(nextCard._id),
    ]);
  } else if (nextCard && nextCard.position <= 0.001) {
    await renormalizeColumnCards(targetCol._id, card._id);
    nextCard = await Card.findById(nextCard._id);
  }

  // compute the new position
  let position;
  if (prevCard && nextCard)
    position = (prevCard.position + nextCard.position) / 2;
  else if (nextCard) position = nextCard.position / 2;
  else if (prevCard) position = prevCard.position + 1000;
  else {
    // no neighbors: only valid if the target column has no other cards
    const others = await Card.countDocuments({
      column: targetCol._id,
      _id: { $ne: card._id },
    });
    if (others > 0)
      throw new BadRequestError("prevCardId or nextCardId is required");
    position = 1000;
  }

  card.column = targetCol._id;
  card.position = position;
  await card.save();
  await touchBoard(req.board._id);

  res.status(StatusCodes.OK).json({ card });
};
