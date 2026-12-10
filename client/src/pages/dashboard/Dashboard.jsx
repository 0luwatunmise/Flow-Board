import { useState } from "react";
import { Plus, Search, UsersRound } from "lucide-react";
import NavBar from "../../components/shared/NavBar";
import RouteLoading from "../../components/shared/RouteLoading";
import TeamCard from "../../components/dashboard/TeamCard";
import NewTeamModal from "../../components/dashboard/NewTeamModal";
import { useAuthStore } from "../../store/authStore";
import { useTeams } from "../../hooks/shared/useTeams";
import "./Dashboard.css";

export default function Dashboard() {
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [query, setQuery] = useState("");

  // Load the current user and their teams before deriving dashboard totals.
  const user = useAuthStore((state) => state.user);
  const { teams, isLoading, isError, isFetching, refetch } = useTeams();

  const ownedCount = teams.filter((team) =>
    team.members.some(
      (member) =>
        String(member.userId) === String(user?.userId) &&
        member.role === "owner",
    ),
  ).length;

  let boardCount = 0;
  for (const team of teams) {
    boardCount += team.boardCount || 0;
  }

  const filteredTeams = teams.filter((team) =>
    team.name.toLowerCase().includes(query.toLowerCase()),
  );

  if (isLoading) return <RouteLoading />;

  if (isError && teams.length === 0) {
    return (
      <div className="dashboard-page">
        <NavBar />
        <main className="dashboard-main">
          <div className="dashboard-error" role="alert">
            <p>Unable to load your teams. Please try again.</p>
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
            >
              {isFetching ? "Retrying…" : "Retry"}
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <NavBar />

      <main className="dashboard-main">
        <header className="dashboard-header">
          <h1>{`Welcome, ${user?.name.split(" ")[0] || "User"}`}</h1>
          <p>
            {teams.length === 0
              ? "Create a team to get started."
              : `You're in ${teams.length} ${teams.length === 1 ? "team" : "teams"} and own ${ownedCount}.`}
          </p>
        </header>

        <section className="dashboard-summary">
          <article className="summary-tile">
            <span>Teams</span>
            <strong>{teams.length}</strong>
          </article>
          <article className="summary-tile">
            <span>Boards</span>
            <strong>{boardCount}</strong>
          </article>
          <article className="summary-tile">
            <span>Owned</span>
            <strong>{ownedCount}</strong>
          </article>
        </section>

        <section className="dashboard-teams-section" id="teams">
          <div className="teams-toolbar">
            <label className="team-search">
              <Search size={16} />
              <input
                type="search"
                placeholder="Search teams"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <button
              className="new-team-btn"
              type="button"
              onClick={() => setShowTeamModal(true)}
            >
              <Plus size={16} strokeWidth={2} />
              <span>New team</span>
            </button>
          </div>
          <div
            className={`team-card-grid${filteredTeams.length === 0 ? " is-empty" : ""}`}
          >
            {filteredTeams.length === 0 ? (
              <div className="team-empty-state">
                <span className="team-empty-state-icon">
                  <UsersRound size={26} strokeWidth={1.8} />
                </span>
                <div className="team-empty-state-copy">
                  <h3>
                    {teams.length === 0 ? "No teams yet" : "No teams found"}
                  </h3>
                  <p>
                    {teams.length === 0
                      ? "Create your first team."
                      : "Try another search."}
                  </p>
                </div>
              </div>
            ) : (
              filteredTeams.map((team) => {
                return <TeamCard key={team.id} team={team} />;
              })
            )}
          </div>
        </section>
      </main>

      {showTeamModal && (
        <NewTeamModal onClose={() => setShowTeamModal(false)} />
      )}
    </div>
  );
}
