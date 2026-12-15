import Team from "../models/Team.js";

// Board or member mutations call this helper to refresh team activity.
const touchTeam = (teamId) =>
  Team.updateOne({ _id: teamId }, { $set: { updatedAt: new Date() } });

export default touchTeam;
