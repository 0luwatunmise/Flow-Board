import NavBar from "../components/NavBar";
import { Plus } from "lucide-react";
import "./Dashboard.css";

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

      <section className="dashboard-teams-section">
        
        <div className="teams-section-header">
          <h2>Your teams</h2>

          <button className="new-team-btn" type="button">
            <Plus size={16} strokeWidth={2} />
            <span>Team</span>
          </button>
        </div>




      </section>
    </div>
  );
}
