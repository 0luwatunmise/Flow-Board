import express from "express";
import {
  createCard,
  createColumn,
  deleteColumn,
  getCards,
  getColumns,
  renameColumn,
  reorderColumn,
} from "../controllers/column.js";
import loadBoard from "../middleware/loadBoard.js";
import requireTeamRole from "../middleware/requireTeamRole.js";
import validation from "../middleware/validation.js";
import {
  createCardSchema,
  createColumnSchema,
  reorderColumnSchema,
} from "../schemas/validation-schemas.js";

const router = express.Router({ mergeParams: true });

// Middleware order: verify team role, load the board, validate the payload,
// then run the controller. This keeps ownership checks before database writes.
router
  .route("/")
  .post(
    requireTeamRole("owner", "admin"),
    loadBoard,
    validation(createColumnSchema),
    createColumn,
  )
  .get(requireTeamRole("owner", "admin", "member"), loadBoard, getColumns);

router
  .route("/:columnId")
  .patch(
    requireTeamRole("owner", "admin"),
    loadBoard,
    validation(createColumnSchema),
    renameColumn,
  )
  .delete(requireTeamRole("owner", "admin"), loadBoard, deleteColumn);

router
  .route("/:columnId/move")
  .patch(
    requireTeamRole("owner", "admin"),
    loadBoard,
    validation(reorderColumnSchema),
    reorderColumn,
  );

router
  .route("/:columnId/cards")
  .post(
    requireTeamRole("owner", "admin", "member"),
    loadBoard,
    validation(createCardSchema),
    createCard,
  )
  .get(requireTeamRole("owner", "admin", "member"), loadBoard, getCards);

export default router;
