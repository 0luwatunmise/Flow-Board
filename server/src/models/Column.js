import mongoose from "mongoose";

const ColumnSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Column name is required"],
      trim: true,
      minlength: [1, "Column name cannot be empty"],
      maxlength: [100, "Column name must be 100 characters or fewer"],
    },
    board: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Board",
      required: [true, "Column board is required"],
    },
    position: {
      type: Number,
      required: [true, "Column position is required"],
      min: [0, "Column position cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "Column position must be a whole number",
      },
    },
  },
  { timestamps: true },
);

 

const Column = mongoose.model("Column", ColumnSchema);

export default Column;
