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
router.route("/:teamId/members").post(requireTeamRole("owner", "admin"), addMember);
router
  .route("/:teamId/members/:userId")
  .patch(requireTeamRole("owner", "admin"), updateMemberRole)
  .delete(requireTeamRole("owner", "admin"), removeMember);

router
  .route("/:teamId/leave")
  .post(requireTeamRole("owner", "admin", "member"), leaveTeam);

export default router;
