import { Clock3, Users } from 'lucide-react';
import './BoardCard.css';

function BoardCard({
  name = 'Product Roadmap',
  team = 'Product Team',
  lastUpdated = 'Updated 2 hours ago',
}) {
  return (
    <article className="board-card">
      <h3 className="board-card__name">{name}</h3>
      <p className="board-card__team">
        <Users size={15} aria-hidden="true" />
        <span>{team}</span>
      </p>
      <p className="board-card__updated">
        <Clock3 size={14} aria-hidden="true" />
        <span>{lastUpdated}</span>
      </p>
    </article>
  );
}

export default BoardCard;
