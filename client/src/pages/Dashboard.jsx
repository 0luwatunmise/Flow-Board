import NavBar from "../components/NavBar";
import TeamCard from "../components/TeamCard";
import NewTeamModal from "../components/NewTeamModal";
import { Plus, UsersRound } from "lucide-react";
import "./Dashboard.css";
import BoardCard from "../components/BoardCard";
import { useEffect, useState } from "react";
import api from "../lib/axios";
import toast from "react-hot-toast";

export default function Dashboard() {
  const [teams, setTeams] = useState([]);
  const [showTeamModal, setShowTeamModal] = useState(false);

  useEffect(() => {
    async function loadTeams() {
      try {
        const { data } = await api.get("/teams");
        setTeams(data.teams);
      } catch (error) {
        toast.error(
          error.response?.data?.msg ||
            "Unable to load your teams. Please try again.",
        );
      }
    }

    loadTeams();
  }, []);

  return (
    <div className="dashboard-page">
      <NavBar />

      <header className="dashboard-header">
        <div className="dashboard-header-copy">
          <h1>Good work starts here.</h1>
          <p className="dashboard-header-subtitle">
            Bring your team together and keep every project moving.
          </p>
        </div>
      </header>

      <section className="dashboard-teams-section" id="teams">
        <div className="teams-section-header">
          <h2>Your teams</h2>

          <button
            className="new-team-btn"
            type="button"
            onClick={() => setShowTeamModal(true)}
          >
            <Plus size={16} strokeWidth={2} />
            <span>Team</span>
          </button>
        </div>

        <div className="team-card-grid">
          {teams.length === 0 ? (
            <div className="team-empty-state">
              <span className="team-empty-state-icon">
                <UsersRound size={26} strokeWidth={1.8} />
              </span>
              <div className="team-empty-state-copy">
                <h3>No teams yet</h3>
                <p>Create your first team.</p>
              </div>
            </div>
          ) : (
            teams.map((team) => {
              return <TeamCard key={team.id} team={team} />;
            })
          )}
        </div>
      </section>

      <section className="dashboard-boards-section" id="boards">
        <h2>Recent boards</h2>
        <div className="board-card-grid">
          <BoardCard />
          <BoardCard />
          <BoardCard />
          <BoardCard />
          <BoardCard />
          <BoardCard />
        </div>
      </section>

      {showTeamModal && (
        <NewTeamModal
          onClose={() => setShowTeamModal(false)}
          onCreated={(newTeam) => setTeams((prev) => [newTeam, ...prev])}
        />
      )}
    </div>
  );
}
