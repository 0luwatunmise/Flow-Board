import { ForbiddenError, NotFoundError } from "../errors/errors.js";
import Team from "../models/Team.js";

const requireTeamRole = (...allowedRoles) => {
  return async (req, res, next) => {
    // Team membership is also the authorization boundary for nested board,
    // column, and card routes.
    const team = await Team.findById(req.params.teamId);

    if (!team) {
      throw new NotFoundError("Team not found");
    }

    const member = team.members.find((member) =>
      member.user.equals(req.user.id),
    );

    if (!member) throw new NotFoundError("Team not found");
    if (!allowedRoles.includes(member.role)) {
      throw new ForbiddenError(
        "You do not have permission to manage this team",
      );
    }

    req.team = team;
    req.memberRole = member.role;
    next();
  };
};

export default requireTeamRole;
