import { Clock3, Users } from 'lucide-react';
import './BoardCard.css';

function BoardCard({
  name = 'Product Roadmap',
  team = 'Product Team',
  lastUpdated = 'Updated 2 hours ago',
}) {
  return (
    <article className="board-card">
      <h3 className="board-card-name">{name}</h3>
      <p className="board-card-team">
        <Users size={15} />
        <span>{team}</span>
      </p>
      <p className="board-card-updated">
        <Clock3 size={14} />
        <span>{lastUpdated}</span>
      </p>
    </article>
  );
}

export default BoardCard;
