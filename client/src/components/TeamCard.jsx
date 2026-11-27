import { Link } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
//import { Users } from 'lucide-react';
import "./TeamCard.css";

export default function TeamCard({ team }) {
  const {user} = useAuthStore.getState()
  const member = team.members.find(
    (teamMember) => teamMember.userId === user.userId,
  );
  const memberRole = member.role;
  return (
    <Link className="team-card" to={`/boards`}>
      <h3 className="team-card-name">{team.name}</h3>
      <span className="team-card-members">{team.members.length} members</span>
      <span className={`team-card-role team-card-role-${memberRole}`}>
        {memberRole}
      </span>
    </Link>
  );
}
