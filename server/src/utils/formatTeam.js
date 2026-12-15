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

export default formatTeam;
