import mongoose from "mongoose";

const BoardSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Board title is required"],
      trim: true,
      minlength: [1, "Board title cannot be empty"],
      maxlength: [100, "Board title must be 100 characters or fewer"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, "Board description must be 1000 characters or fewer"],
      default: "",
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: [true, "Board team is required"],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Board creator is required"],
    },
  },
  { timestamps: true },
);

const Board = mongoose.model("Board", BoardSchema);

export default Board;
