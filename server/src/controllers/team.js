import { StatusCodes } from "http-status-codes";
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "../errors/errors.js";
import Team from "../models/Team.js";
import User from "../models/Auth.js";
import Board from "../models/Board.js";

const formatTeam = (team) => {
  const roleOrder = { owner: 0, admin: 1, member: 2 };

  return {
    id: team._id,
    name: team.name,
    owner: team.owner,
    updatedAt: team.updatedAt,
    boardCount: team.boardCount || 0,
    members: team.members
      .map((member) => ({
        userId: member.user._id,
        name: member.user.name,
        email: member.user.email,
        role: member.role,
      }))
      .sort((a, b) => roleOrder[a.role] - roleOrder[b.role]),
  };
};

export const createTeam = async (req, res) => {
  const name = req.body.name?.trim();

  if (!name) {
    throw new BadRequestError("Please provide a team name");
  }
  const owner = req.user.id;

  const team = await Team.create({
    name,
    owner,
    members: [{ user: owner, role: "owner" }],
  });

  await team.populate("members.user", "name email");
  res.status(StatusCodes.CREATED).json({ team: formatTeam(team) });
};

export const getTeams = async (req, res) => {
  const teams = await Team.find({ "members.user": req.user.id })
    .sort("-updatedAt")
    .populate("members.user", "name email")
    .lean(); //return plain JavaScript objects instead of full Mongoose documents

  await Promise.all(
    teams.map(async (team) => {
      team.boardCount = await Board.countDocuments({ team: team._id });
    }),
  );

  res.status(StatusCodes.OK).json({ teams: teams.map(formatTeam) });
};

export const addMember = async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    throw new NotFoundError("User not found");
  }

  const team = req.team;

  if (team.members.some((member) => member.user.equals(user._id))) {
    throw new ConflictError("This user is already a member of the team");
  }

  team.members.push({ user: user._id, role: "member" });
  await team.save();
  await team.populate("members.user", "name email");

  res.status(StatusCodes.CREATED).json({ team: formatTeam(team) });
};

export const updateMemberRole = async (req, res) => {
  const { userId } = req.params;
  const { role } = req.body;
  const team = req.team;

  if (!["admin", "member"].includes(role)) {
    throw new BadRequestError("Role must be either admin or member");
  }

  const member = team.members.find((member) => member.user.equals(userId));
  if (!member) {
    throw new NotFoundError("Member not found");
  }

  if (member.role === "owner") {
    throw new ForbiddenError("The team owner's role cannot be changed");
  }

  if (member.role === "admin" && req.memberRole !== "owner") {
    throw new ForbiddenError("Only the owner can change an admin's role");
  }

  member.role = role;
  await team.save();
  await team.populate("members.user", "name email");

  res.status(StatusCodes.OK).json({ team: formatTeam(team) });
};

export const removeMember = async (req, res) => {
  const team = req.team;
  const userId = req.params.userId;
  const member = req.team.members.find((member) => member.user.equals(userId));

  if (!member) {
    throw new NotFoundError("Member not found");
  }

  // leaving goes through /leave so owner succession isn't skipped
  if (req.user.id === userId) {
    throw new BadRequestError("Use the leave route to remove yourself");
  }

  if (member.role === "owner") {
    throw new ForbiddenError("The team owner cannot be removed");
  }

  if (req.memberRole === "admin" && member.role !== "member") {
    throw new ForbiddenError("Only the owner can remove an admin");
  }

  team.members = team.members.filter((members) => !members.user.equals(userId));
  await team.save();
  await team.populate("members.user", "name email");

  res.status(StatusCodes.OK).json({ team: formatTeam(team) });
};

export const leaveTeam = async (req, res) => {
  const team = req.team;
  const member = team.members.find((member) => member.user.equals(req.user.id));

  if (member.role === "owner") {
    const members = team.members.filter(
      (members) => !members.user.equals(req.user.id),
    );

    // owner was the last person: delete the team
    if (members.length === 0) {
      await team.deleteOne();
      return res.status(StatusCodes.NO_CONTENT).end();
    }

    // successor: first ADMIN in the list, otherwise first MEMBER
    const successor =
      members.find((member) => member.role === "admin") || members[0];
    successor.role = "owner";
    team.owner = successor.user;
  }

  team.members = team.members.filter(
    (member) => !member.user.equals(req.user.id),
  );
  await team.save();
  res.status(204).end();
};
