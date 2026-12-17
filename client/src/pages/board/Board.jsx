import { Link, useParams } from "react-router-dom";
import { useState } from "react";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import NavBar from "../../components/shared/NavBar";
import RouteLoading from "../../components/shared/RouteLoading";
import AddColumnModal from "../../components/board/AddColumnModal";
import DeleteBoardModal from "../../components/board/DeleteBoardModal";
import BoardSection from "../../components/board/BoardSection";
import { useBoard } from "../../hooks/board/useBoard";
import { useTeams } from "../../hooks/shared/useTeams";
import { useAuthStore } from "../../store/authStore";

import "./Board.css";

export default function Board() {
  const { teamId, boardId } = useParams();
  // Page-level modal state stays here because the modals affect board actions
  // rendered at this level.
  const [showDeleteBoardModal, setShowDeleteBoardModal] = useState(false);
  const [showAddColumnModal, setShowAddColumnModal] = useState(false);

  // Resolve the team and current member before requesting board.
  const { teams, isLoading: isTeamsLoading } = useTeams();
  const team = teams.find((team) => String(team.id) === String(teamId));
  const user = useAuthStore((state) => state.user);
  const currentMember = team?.members.find(
    (member) => String(member.userId) === String(user?.userId),
  );
  const canManageBoard = ["owner", "admin"].includes(currentMember?.role);

  // The board request starts after the team is available.
  const {
    board,
    isLoading: isBoardLoading,
    isError: isBoardError,
    isFetching: isBoardFetching,
    refetch: refetchBoard,
  } = useBoard(team?.id, boardId);

  if (isTeamsLoading || isBoardLoading) {
    return <RouteLoading />;
  }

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
            <h1>{board?.name || "Board"}</h1>
            <p>{team?.name || "Team"}</p>
          </div>
          <div className="board-header-right">
            {canManageBoard && (
              <>
                <button
                  className="board-add-column"
                  type="button"
                  disabled={!team || !board}
                  onClick={() => setShowAddColumnModal(true)}
                >
                  <Plus size={16} /> Add column
                </button>
                <button
                  className="board-delete"
                  type="button"
                  disabled={!team || !board}
                  onClick={() => setShowDeleteBoardModal(true)}
                >
                  <Trash2 size={16} /> Delete
                </button>
              </>
            )}
          </div>
        </header>

        {(isBoardError || (team && !board)) && (
          <div className="board-detail-error" role="alert">
            <p>Unable to load this board. Please try again.</p>
            <button
              type="button"
              onClick={() => refetchBoard()}
              disabled={isBoardFetching}
            >
              {isBoardFetching ? "Retrying…" : "Retry"}
            </button>
          </div>
        )}

        {team && board && (
          <BoardSection
            teamId={team.id}
            boardId={board._id}
            canManageBoard={canManageBoard}
          />
        )}
      </main>
      {showAddColumnModal && team && board && (
        <AddColumnModal
          teamId={team.id}
          boardId={board._id}
          onClose={() => setShowAddColumnModal(false)}
        />
      )}
      {showDeleteBoardModal && team && board && (
        <DeleteBoardModal
          teamId={team.id}
          boardId={board._id}
          onClose={() => setShowDeleteBoardModal(false)}
        />
      )}
    </div>
  );
}
