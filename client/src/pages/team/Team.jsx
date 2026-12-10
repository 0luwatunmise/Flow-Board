import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, LogOut, Plus, UsersRound } from "lucide-react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import NavBar from "../../components/shared/NavBar";
import NewBoardModal from "../../components/team/NewBoardModal";
import LeaveTeamModal from "../../components/team/LeaveTeamModal";
import MemberModal from "../../components/team/MemberModal";
import RouteLoading from "../../components/shared/RouteLoading";
import { useBoards } from "../../hooks/team/useBoards";
import { useAddTeamMember } from "../../hooks/team/useAddTeamMember";
import { useLeaveTeam } from "../../hooks/team/useLeaveTeam";
import { useTeams } from "../../hooks/shared/useTeams";
import { useAuthStore } from "../../store/authStore";
import getInitials from "../../utils/initials";
import toast from "react-hot-toast";
import "./Team.css";

dayjs.extend(relativeTime);

export default function Team() {
  const { teams, isLoading: isTeamsLoading } = useTeams();
  const { teamId } = useParams();
  const {
    boards,
    isLoading: isBoardsLoading,
    isError: isBoardsError,
    isFetching: isBoardsFetching,
    refetch: refetchBoards,
  } = useBoards(teamId);
  const addMember = useAddTeamMember(teamId);
  const leaveTeam = useLeaveTeam(teamId);
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);

  const [email, setEmail] = useState("");
  const [showBoardModal, setShowBoardModal] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);

  const team = teams.find((team) => String(team.id) === String(teamId)) || null;

  const currentMember = team?.members.find(
    (member) => String(member.userId) === String(user?.userId),
  );
  const canManage = ["owner", "admin"].includes(currentMember?.role);

  function addMemberFn(event) {
    event.preventDefault();
    if (!email.trim() || addMember.isPending) return;
    addMember.mutate(email.trim(), {
      onSuccess: () => setEmail(""),
    });
  }

  function leaveTeamFn() {
    leaveTeam.mutate(undefined, {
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

  const isLeaving = leaveTeam.isPending;
  const addingMember = addMember.isPending;

  if (isTeamsLoading || isBoardsLoading) return <RouteLoading />;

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
                    to={`/teams/${team.id}/boards/${board._id}`}
                  >
                    <strong>{board.name}</strong>
                    <span>
                      Updated{" "}
                      {dayjs(board.updatedAt || board.createdAt).fromNow()}
                    </span>
                  </Link>
                ))}
                {isBoardsError && boards.length === 0 ? (
                  <div className="team-board-error" role="alert">
                    <p>Unable to load boards. Please try again.</p>
                    <button
                      type="button"
                      onClick={() => refetchBoards()}
                      disabled={isBoardsFetching}
                    >
                      {isBoardsFetching ? "Retrying…" : "Retry"}
                    </button>
                  </div>
                ) : boards.length === 0 ? (
                  <div className="team-board-empty">
                    No boards yet. Create one to get started.
                  </div>
                ) : null}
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
                      <button
                        className="team-member-row-button"
                        type="button"
                        onClick={() => setSelectedMember(member)}
                      >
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
                      </button>
                    </li>
                  ))}
                </ul>
                {canManage && (
                  <form className="team-add-member" onSubmit={addMemberFn}>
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
          teamId={teamId}
          onClose={() => setShowBoardModal(false)}
        />
      )}
      {showLeaveConfirm && (
        <LeaveTeamModal
          onClose={() => setShowLeaveConfirm(false)}
          onConfirm={leaveTeamFn}
          isLeaving={isLeaving}
        />
      )}
      {selectedMember && (
        <MemberModal
          teamId={teamId}
          member={selectedMember}
          currentMemberRole={currentMember?.role}
          onClose={() => setSelectedMember(null)}
        />
      )}
    </div>
  );
}
