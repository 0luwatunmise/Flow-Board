import getInitials from "../../utils/initials";
import "./MemberCard.css";

export default function MemberCard({ member, currentUserId, onClick }) {
  const isCurrentUser = String(member.userId) === String(currentUserId);

  return (
    <li className="team-member-row">
      <button
        className="team-member-row-button"
        type="button"
        onClick={onClick}
      >
        <span
          className={`team-member-avatar${isCurrentUser ? " is-current" : ""}`}
        >
          {getInitials(member.name)}
        </span>
        <span className="team-member-info">
          <strong>
            {member.name}
            {isCurrentUser ? " (you)" : ""}
          </strong>
          <span>{member.email}</span>
        </span>
        <span className={`team-role-badge role-${member.role}`}>
          {member.role}
        </span>
      </button>
    </li>
  );
}
