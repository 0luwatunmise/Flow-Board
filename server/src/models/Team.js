import mongoose from "mongoose";

const teamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Team name is required"],
      trim: true,
      minlength: [1, "Team name cannot be empty"],
      maxlength: [100, "Team name must be 100 characters or fewer"],
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    members: {
      type: [
        {
          user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
          },
          role: {
            type: String,
            enum: ["owner", "admin", "member"],
            default: "member",
          },
        },
      ],
      default: [],
    },
  },
  { timestamps: true },
);

const Team = mongoose.model("Team", teamSchema);
export default Team;
