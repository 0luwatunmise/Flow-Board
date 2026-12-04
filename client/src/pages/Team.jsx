/*
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, LogOut, Plus, UsersRound } from "lucide-react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import NavBar from "../components/NavBar";
import NewBoardModal from "../components/NewBoardModal";
import RouteLoading from "../components/RouteLoading";
import { useTeamBoards } from "../hooks/useBoards";
import {
  useAddTeamMember,
  useLeaveTeam,
  useTeams,
} from "../hooks/useTeams";
import { useAuthStore } from "../store/authStore";
import getInitials from "../utils/initials";
import toast from "react-hot-toast";
import "./Team.css";

dayjs.extend(relativeTime);

export default function Team() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const teamsQuery = useTeams();
  const { teams, isLoading: isLoadingTeams } = teamsQuery;
  const boardsQuery = useTeamBoards(id);
  const { boards } = boardsQuery;
  const [email, setEmail] = useState("");
  const [showBoardModal, setShowBoardModal] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const addMemberMutation = useAddTeamMember(id);
  const leaveTeamMutation = useLeaveTeam(id);

  const team = teams.find((item) => String(item.id) === String(id)) || null;

  const currentMember = team?.members.find(
    (member) => String(member.userId) === String(user?.userId),
  );
  const canManage = ["owner", "admin"].includes(currentMember?.role);

  function addMember(event) {
    event.preventDefault();
    if (!email.trim() || addMemberMutation.isPending) return;
    addMemberMutation.mutate(email.trim(), {
      onSuccess: () => setEmail(""),
    });
  }

  function leaveTeam() {
    leaveTeamMutation.mutate(undefined, {
      onSuccess: () => {
        toast.success(
          currentMember?.role === "owner" && team.members.length === 1
            ? "Team deleted"
            : "You left the team",
        );
        navigate("/", { replace: true });
      },
    });
  }

  const isLeaving = leaveTeamMutation.isPending;
  const addingMember = addMemberMutation.isPending;

  if (isLoadingTeams || boardsQuery.isLoading) return <RouteLoading />;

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
                        {getInitials(member.name)}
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
        />
      )}
      {showLeaveConfirm && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isLeaving)
              setShowLeaveConfirm(false);
          }}
        >
          <section
            className="modal-dialog leave-team-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="leave-team-title"
          >
            <div className="modal-header">
              <h2 id="leave-team-title">Leave team</h2>
            </div>
            <p>Are you sure you want to leave this team?</p>
            <div className="modal-actions">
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
*/
