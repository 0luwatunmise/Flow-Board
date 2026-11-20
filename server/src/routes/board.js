import express from "express";
import {
  createBoard,
  deleteBoard,
  getAllBoards,
  getSingleBoard,
} from "../controllers/board.js";
import requireTeamRole from "../middleware/requireTeamRole.js";
import validation from "../middleware/validation.js";
import { createBoardSchema } from "../schemas/validation-schemas.js";

const router = express.Router({ mergeParams: true });

router
  .route("/")
  .post(
    requireTeamRole("owner", "admin"),
    validation(createBoardSchema),
    createBoard,
  )
  .get(requireTeamRole("owner", "admin", "member"), getAllBoards);
router
  .route("/:boardId")
  .get(requireTeamRole("owner", "admin", "member"), getSingleBoard)
  .delete(requireTeamRole("admin", "member"), deleteBoard);

export default router;
