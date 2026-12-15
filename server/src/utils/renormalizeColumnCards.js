import Card from "../models/Card.js";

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

export default renormalizeColumnCards;
