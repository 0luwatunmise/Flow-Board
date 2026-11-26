import NavBar from "../components/NavBar";
import TeamCard from "../components/TeamCard";
import { Plus } from "lucide-react";
import "./Dashboard.css";
import BoardCard from "../components/BoardCard";

export default function Dashboard() {
  return (
    <div className="dashboard-page">
      <NavBar />

      <header className="dashboard-header">
        <div className="dashboard-header__copy">
          <h1>Good work starts here.</h1>
          <p className="dashboard-header__subtitle">
            Bring your team together and keep every project moving.
          </p>
        </div>
      </header>

      <section className="dashboard-teams-section" id="teams">
        <div className="teams-section-header">
          <h2>Your teams</h2>

          <button className="new-team-btn" type="button">
            <Plus size={16} strokeWidth={2} />
            <span>Team</span>
          </button>
        </div>
        <div className="team-card-grid">
          <TeamCard />
          <TeamCard
            name="Design Crew"
            role="Owner"
            memberCount={4}
            boardId="design-board"
          />
          <TeamCard
            name="Growth Team"
            role="Member"
            memberCount={8}
            boardId="growth-board"
          />
          <TeamCard
            name="Growth Team"
            role="Member"
            memberCount={8}
            boardId="growth-board"
          />
        </div>

      </section>

      <section className="dashboard-boards-section" id="boards">
        <h2>Recent boards</h2>
        <div className="board-card-grid">
          <BoardCard />
          <BoardCard />
          <BoardCard />
          <BoardCard />
        </div>
      </section>
    </div>
  );
}
