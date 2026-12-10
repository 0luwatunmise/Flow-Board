import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Plus,
  Trash2,
} from "lucide-react";
import NavBar from "../../components/shared/NavBar";
import "./Board.css";

const columns = [
  {
    name: "To do",
    cards: [
      { title: "Set up auth routes", due: "Dec 14", assignee: "OT" },
      { title: "Write API docs", due: "Dec 15", assignee: "AB" },
      { title: "Fix refresh token bug", due: "Dec 16", assignee: "AB" },
    ],
  },
  {
    name: "In progress",
    cards: [
      { title: "Build Board component", due: "Dec 12", assignee: "OT" },
      { title: "Socket.io events", due: "Dec 13", assignee: "AB" },
    ],
  },
  {
    name: "Done",
    cards: [
      { title: "Team page and members", due: "Dec 10", assignee: "OT" },
    ],
  },
];

function Avatar({ initials, color }) {
  return <span className={`board-avatar ${color}`}>{initials}</span>;
}

export default function Board() {
  const { teamId } = useParams();

  return (
    <div className="board-page">
      <NavBar />
      <main className="board-main">
        <Link
          className="board-back-link"
          to={teamId ? `/teams/${teamId}` : "/"}
        >
          <ArrowLeft size={17} /> Team
        </Link>
        <header className="board-header">
          <div className="board-heading">
            <h1>Sprint planning</h1>
            <p>Design team</p>
          </div>
          <div className="board-header-right">
            <button className="board-delete" type="button">
              <Trash2 size={16} /> Delete
            </button>
          </div>
        </header>

        <section className="board-shell" aria-label="Sprint planning board">
          <div className="board-columns">
            {columns.map((column) => (
              <section className="board-column" key={column.name}>
                <div className="board-column-heading">
                  <h2>{column.name}</h2>
                  <span className="board-column-count">
                    {column.cards.length}
                  </span>
                  <button
                    type="button"
                    aria-label={`Delete ${column.name} column`}
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
                <div className="board-card-list">
                  {column.cards.map((card) => (
                    <article className="task-card" key={card.title}>
                      <div className="task-card-title-row">
                        <h3>{card.title}</h3>
                        <button
                          type="button"
                          aria-label={`Delete ${card.title}`}
                        >
                          <Trash2 size={19} />
                        </button>
                      </div>
                      {(card.due || card.assignee) && (
                        <div className="task-card-meta">
                          {card.due && (
                            <span className="task-due">
                              <CalendarDays size={18} /> {card.due}
                            </span>
                          )}
                          {card.assignee && (
                            <Avatar
                              initials={card.assignee}
                              color={
                                card.assignee === "OT" ? "blue" : "green"
                              }
                            />
                          )}
                        </div>
                      )}
                    </article>
                  ))}
                  <button className="board-add-card" type="button">
                    <Plus size={22} /> Add card
                  </button>
                </div>
              </section>
            ))}
            <button className="board-add-column" type="button">
              <Plus size={18} />
              <span>Add column</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
