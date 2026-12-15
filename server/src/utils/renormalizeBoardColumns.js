import Column from "../models/Column.js";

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

export default renormalizeBoardColumns;
