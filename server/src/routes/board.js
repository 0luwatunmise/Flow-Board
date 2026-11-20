import express from "express";
import {
  createBoard,
  deleteBoard,
  getAllBoards,
  getSingleBoard,
} from "../controllers/board.js";
import requireTeamRole from "../middleware/requireTeamRole.js";

const router = express.Router({ mergeParams: true });

router
  .route("/")
  .post(requireTeamRole("owner", "admin"), createBoard)
  .get(requireTeamRole("owner", "admin", "member"), getAllBoards);
router
  .route("/:boardId")
  .get(requireTeamRole("owner", "admin", "member"), getSingleBoard)
  .delete(requireTeamRole("admin", "member"), deleteBoard);

export default router;
