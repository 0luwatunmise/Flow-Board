import mongoose from "mongoose";

const CardSchema = new mongoose.Schema(
  {
    // Position is the display-order value; createdBy is populated for UI data.
    description: {
      type: String,
      trim: true,
      maxlength: [5000, "Card description must be 5000 characters or fewer"],
      default: "",
    },
    board: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Board",
      required: [true, "Card board is required"],
    },
    column: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Column",
      required: [true, "Card column is required"],
    },
    position: {
      type: Number,
      required: [true, "Card position is required"],
      min: [0, "Card position cannot be negative"],
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Card creator is required"],
    },
  },
  { timestamps: true },
);

const Card = mongoose.model("Card", CardSchema);

export default Card;
