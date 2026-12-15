import express from "express";
import {
  deleteCard,
  moveCard,
  updateCard,
} from "../controllers/card.js";
import loadBoard from "../middleware/loadBoard.js";
import requireTeamRole from "../middleware/requireTeamRole.js";
import validation from "../middleware/validation.js";
import {
  moveCardSchema,
  updateCardSchema,
} from "../schemas/validation-schemas.js";

const router = express.Router({ mergeParams: true });

// Card routes inherit team membership and board loading for every operation.
router.use(
  requireTeamRole("owner", "admin", "member"),
  loadBoard,
);

router
  .route("/:cardId")
  .patch(validation(updateCardSchema), updateCard)
  .delete(deleteCard);

router
  .route("/:cardId/move")
  .patch(validation(moveCardSchema), moveCard);

export default router;
