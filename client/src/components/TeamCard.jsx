import { Link } from 'react-router-dom';
import { Users } from 'lucide-react';
import './TeamCard.css';

export default function TeamCard({
  name = 'Product Team',
  role = 'Member',
  memberCount = 6,
  boardId = 'demo-board',
}) {
  return (
    <Link className="team-card" to={`/boards/${boardId}`}>
      <h3 className="team-card__name">{name}</h3>
      <span className="team-card__members">
        <Users size={15} aria-hidden="true" />
        {memberCount} members
      </span>
      <span
        className={`team-card__role team-card__role--${role.toLowerCase()}`}
      >
        {role}
      </span>
    </Link>
  );
}
