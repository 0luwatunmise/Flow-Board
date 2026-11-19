import express from "express";
import {
  addMember,
  createTeam,
  getTeams,
  updateMemberRole,
  removeMember,
  leaveTeam,
} from "../controllers/team.js";
import requireTeamRole from "../middleware/requireTeamRole.js";

const router = express.Router();

router.route("/").post(createTeam).get(getTeams);
router.route("/:id/members").post(requireTeamRole("owner", "admin"), addMember);
router
  .route("/:id/members/:userId")
  .patch(requireTeamRole("owner", "admin"), updateMemberRole)
  .delete(requireTeamRole("owner", "admin"), removeMember);

router
  .route("/:id/leave")
  .post(requireTeamRole("owner", "admin", "member"), leaveTeam);

export default router;
