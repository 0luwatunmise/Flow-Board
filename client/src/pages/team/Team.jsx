import { Link, useParams } from "react-router-dom";
import { useState } from "react";
import { ArrowLeft, LogOut, Plus, UsersRound } from "lucide-react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import NavBar from "../../components/shared/NavBar";
import BoardCard from "../../components/team/BoardCard";
import MemberCard from "../../components/team/MemberCard";
import NewBoardModal from "../../components/team/NewBoardModal";
import LeaveTeamModal from "../../components/team/LeaveTeamModal";
import MemberModal from "../../components/team/MemberModal";
import RouteLoading from "../../components/shared/RouteLoading";
import { useAddTeamMember } from "../../hooks/team/useAddTeamMember";
import { useBoards } from "../../hooks/team/useBoards";
import { useTeams } from "../../hooks/shared/useTeams";
import { useAuthStore } from "../../store/authStore";
import "./Team.css";

dayjs.extend(relativeTime);

export default function Team() {
  const { teamId } = useParams();

  // Resolve the team and current member before requesting team boards.
  const { teams, isLoading: isTeamsLoading } = useTeams();
  const team = teams.find((team) => String(team.id) === String(teamId)) || null;
  const user = useAuthStore((state) => state.user);
  const currentMember = team?.members.find(
    (member) => String(member.userId) === String(user?.userId),
  );
  const canManage = ["owner", "admin"].includes(currentMember?.role);

  const {
    boards,
    isLoading: isBoardsLoading,
    isError: isBoardsError,
    isFetching: isBoardsFetching,
    refetch: refetchBoards,
  } = useBoards(team?.id);

  const addMember = useAddTeamMember(teamId);
  const addingMember = addMember.isPending;
  const [email, setEmail] = useState("");
  const [showBoardModal, setShowBoardModal] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);

  function addMemberFn(event) {
    event.preventDefault();
    if (!email.trim() || addMember.isPending) return;
    addMember.mutate(email.trim(), {
      onSuccess: () => setEmail(""),
    });
  }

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
                  <BoardCard
                    key={board._id}
                    name={board.name}
                    lastUpdated={`Updated ${dayjs(board.updatedAt || board.createdAt).fromNow()}`}
                    to={`/teams/${team.id}/boards/${board._id}`}
                  />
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
                    <MemberCard
                      key={member.userId}
                      member={member}
                      currentUserId={user?.userId}
                      onClick={() => setSelectedMember(member)}
                    />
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
      {showLeaveConfirm && team && (
        <LeaveTeamModal
          teamId={team.id}
          isOwner={currentMember?.role === "owner"}
          isLastMember={team.members.length === 1}
          onClose={() => setShowLeaveConfirm(false)}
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
