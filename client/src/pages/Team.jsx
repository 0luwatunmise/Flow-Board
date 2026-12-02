import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, LogOut, Plus, UsersRound } from "lucide-react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import NavBar from "../components/NavBar";
import NewBoardModal from "../components/NewBoardModal";
import RouteLoading from "../components/RouteLoading";
import api from "../lib/axios";
import { useAuthStore } from "../store/authStore";
import toast from "react-hot-toast";
import "./Team.css";

dayjs.extend(relativeTime);

function initials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export default function Team() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [team, setTeam] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [boards, setBoards] = useState([]);
  const [email, setEmail] = useState("");
  const [showBoardModal, setShowBoardModal] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [addingMember, setAddingMember] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadTeam() {
      try {
        const [{ data: teamsData }, { data: boardsData }] = await Promise.all([
          api.get("/teams"),
          api.get(`/teams/${id}/boards`),
        ]);
        if (!active) return;
        setTeam(
          teamsData.teams.find((item) => String(item.id) === String(id)) ||
            null,
        );
        setBoards(boardsData.boards || []);
      } catch (error) {
        toast.error(error.response?.data?.msg || "Unable to load this team.");
      } finally {
        if (active) setIsLoading(false);
      }
    }
    loadTeam();
    return () => {
      active = false;
    };
  }, [id]);

  const currentMember = team?.members.find(
    (member) => String(member.userId) === String(user?.userId),
  );
  const canManage = ["owner", "admin"].includes(currentMember?.role);

  if (isLoading) return <RouteLoading />;

  async function addMember(event) {
    event.preventDefault();
    if (!email.trim() || addingMember) return;
    setAddingMember(true);
    try {
      const { data } = await api.post(`/teams/${id}/members`, {
        email: email.trim(),
      });
      setTeam(data);
      setEmail("");
      toast.success("Member added");
    } catch (error) {
      toast.error(error.response?.data?.msg || "Unable to add this member.");
    } finally {
      setAddingMember(false);
    }
  }

  async function leaveTeam() {
    const ownerLeaving = currentMember?.role === "owner";
    setIsLeaving(true);
    try {
      await api.post(`/teams/${id}/leave`);
      toast.success(
        ownerLeaving && team.members.length === 1
          ? "Team deleted"
          : "You left the team",
      );
      navigate("/", { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.msg || "Unable to leave this team.");
      setIsLeaving(false);
    }
  }

  return (
    <div className="team-page">
      <NavBar />
      <main className="team-main">
        {!team ? (
          <div className="team-loading-error">Team could not be loaded.</div>
        ) : (
          <>
            <Link className="team-back-link" to="/">
              <ArrowLeft size={17} /> All teams
            </Link>
            <div className="team-title-row">
              <div className="team-title-group">
                <h1>{team.name}</h1>
                <span
                  className={`team-role-badge role-${currentMember?.role || "member"}`}
                >
                  {currentMember?.role || "member"}
                </span>
              </div>
              <div className="team-header-actions">
                {canManage && (
                  <button
                    className="team-board-create-button"
                    type="button"
                    onClick={() => setShowBoardModal(true)}
                  >
                    <Plus size={17} /> New board
                  </button>
                )}
                <button
                  className="team-leave-button"
                  type="button"
                  onClick={() => setShowLeaveConfirm(true)}
                >
                  <LogOut size={16} /> Leave team
                </button>
              </div>
            </div>

            <section className="team-section">
              <h2>Boards</h2>
              <div className="team-board-grid">
                {boards.map((board) => (
                  <Link
                    className="team-board-card"
                    key={board._id}
                    to={`/boards/${board._id}`}
                  >
                    <strong>{board.name}</strong>
                    <span>
                      Updated{" "}
                      {dayjs(board.updatedAt || board.createdAt).fromNow()}
                    </span>
                  </Link>
                ))}
                {boards.length === 0 && (
                  <div className="team-board-empty">
                    No boards yet. Create one to get started.
                  </div>
                )}
              </div>
            </section>

            <section className="team-section team-members-section">
              <div className="team-members-heading">
                <h2>
                  <UsersRound size={18} strokeWidth={1.8} /> Team
                </h2>
                <span>
                  {team.members.length}{" "}
                  {team.members.length === 1 ? "member" : "members"}
                </span>
              </div>
              <div className="team-members-card">
                <ul className="team-member-list">
                  {team.members.map((member) => (
                    <li className="team-member-row" key={member.userId}>
                      <span
                        className={`team-member-avatar${String(member.userId) === String(user?.userId) ? " is-current" : ""}`}
                      >
                        {initials(member.name)}
                      </span>
                      <span className="team-member-info">
                        <strong>
                          {member.name}
                          {String(member.userId) === String(user?.userId)
                            ? " (you)"
                            : ""}
                        </strong>
                        <span>{member.email}</span>
                      </span>
                      <span className={`team-role-badge role-${member.role}`}>
                        {member.role}
                      </span>
                    </li>
                  ))}
                </ul>
                {canManage && (
                  <form className="team-add-member" onSubmit={addMember}>
                    <input
                      type="email"
                      aria-label="Member email"
                      placeholder="Add member by email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                    />
                    <button
                      type="submit"
                      disabled={!email.trim() || addingMember}
                    >
                      {addingMember ? "Adding…" : "Add"}
                    </button>
                  </form>
                )}
              </div>
            </section>
          </>
        )}
      </main>
      {showBoardModal && (
        <NewBoardModal
          teamId={id}
          onClose={() => setShowBoardModal(false)}
          onCreated={(board) => setBoards((items) => [board, ...items])}
        />
      )}
      {showLeaveConfirm && (
        <div
          className="new-team-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isLeaving)
              setShowLeaveConfirm(false);
          }}
        >
          <section
            className="new-team-modal leave-team-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="leave-team-title"
          >
            <div className="new-team-modal-header">
              <h2 id="leave-team-title">Leave team</h2>
            </div>
            <p>Are you sure you want to leave this team?</p>
            <div className="new-team-modal-actions">
              <button
                type="button"
                onClick={() => setShowLeaveConfirm(false)}
                disabled={isLeaving}
              >
                No
              </button>
              <button
                className="leave-team-confirm"
                type="button"
                onClick={leaveTeam}
                disabled={isLeaving}
              >
                {isLeaving ? "Leaving…" : "Yes"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
