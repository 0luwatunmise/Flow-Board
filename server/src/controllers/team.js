import { StatusCodes } from "http-status-codes";
import Team from "../models/Team.js";

const formatTeam = (team) => {
  return {
    id: team._id,
    name: team.name,
    owner: team.owner,
    members: team.members.map((member) => ({
      userId: member.user._id,
      name: member.user.name,
      email: member.user.email,
      role: member.role,
    })),
  };
};

export const createTeam = async (req, res) => {
  const name = req.body.name.trim();
  const owner = req.user.id;

  // The creator is the initial owner
  const team = await Team.create({
    name,
    owner,
    members: [{ user: owner, role: "owner" }],
  });

  await team.populate("members.user", "name email");
  res.status(StatusCodes.CREATED).json(formatTeam(team));
};


export const getTeam = async (req, res) => {
  const teams = await Team.find({ "members.user": req.user.id }).populate(
    "members.user",
    "name email",
  );

  res.status(StatusCodes.OK).json({ teams: teams.map(formatTeam) });
};
