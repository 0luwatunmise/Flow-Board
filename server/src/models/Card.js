import mongoose from "mongoose";



const CardSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Card title is required"],
      trim: true,
      minlength: [1, "Card title cannot be empty"],
      maxlength: [200, "Card title must be 200 characters or fewer"],
    },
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
      validate: {
        validator: Number.isInteger,
        message: "Card position must be a whole number",
      },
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
