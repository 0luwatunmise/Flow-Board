import NavBar from "../components/NavBar";

export default function Dashboard() {
  return (
    <div>
      <NavBar />;
      <header className="dashboard-header">
        <h1>Dashboard</h1>
        <div>
          <button>New team</button>
        </div>
      </header>
    </div>
  );
}
