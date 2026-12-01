import { Link } from "react-router-dom";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { useAuthStore } from "../store/authStore";
import "./TeamCard.css";

dayjs.extend(relativeTime);

function initials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export default function TeamCard({ team }) {
  const user = useAuthStore((state) => state.user);
  const member = team.members.find(
    (teamMember) => String(teamMember.userId) === String(user?.userId),
  );
  const memberRole = member?.role || "member";
  const visibleMembers = team.members.slice(0, 3);
  const remainingMembers = team.members.length - visibleMembers.length;

  return (
    <Link className="team-card" to={`/boards/${team.id}`}>
      <span className={`team-card-role team-card-role-${memberRole}`}>
        {memberRole}
      </span>
      <h3 className="team-card-name">{team.name}</h3>
      <p className="team-card-summary">
        {team.members.length} {team.members.length === 1 ? "member" : "members"} · {team.boardCount || 0}{" "}
        {(team.boardCount || 0) === 1 ? "board" : "boards"}
      </p>
      <div className="team-card-footer">
        <div className="team-card-avatars">
          {visibleMembers.map((teamMember, index) => (
            <span
              className={`team-card-avatar${String(teamMember.userId) === String(user?.userId) ? " is-current-user" : ""}`}
              key={teamMember.userId}
              title={teamMember.name}
              style={{ zIndex: visibleMembers.length - index }}
            >
              {initials(teamMember.name)}
            </span>
          ))}
          {remainingMembers > 0 && (
            <span className="team-card-avatar team-card-avatar-more">
              +{remainingMembers}
            </span>
          )}
        </div>
        <span className="team-card-activity">
          Active {dayjs(team.updatedAt).fromNow()}
        </span>
      </div>
    </Link>
  );
}
