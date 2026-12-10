import { Link } from "react-router-dom";
import "./BoardCard.css";

export default function BoardCard({ name, lastUpdated, to }) {
  return (
    <Link className="board-card" to={to}>
      <h3 className="board-card-name">{name}</h3>
      <p className="board-card-updated">{lastUpdated}</p>
    </Link>
  );
}
