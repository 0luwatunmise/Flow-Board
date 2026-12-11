import { Link, useParams } from "react-router-dom";
import { useState } from "react";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import NavBar from "../../components/shared/NavBar";
import RouteLoading from "../../components/shared/RouteLoading";
import NewColumnModal from "../../components/board/NewColumnModal";
import DeleteBoardModal from "../../components/board/DeleteBoardModal";
import { useBoard } from "../../hooks/board/useBoard";
import { useColumns } from "../../hooks/board/useColumns";
import { useTeams } from "../../hooks/shared/useTeams";
import { useAuthStore } from "../../store/authStore";
import "./Board.css";

export default function Board() {
  const { teamId, boardId } = useParams();
  const [showColumnModal, setShowColumnModal] = useState(false);
  const [showDeleteBoardModal, setShowDeleteBoardModal] = useState(false);

  // Resolve the team and current member before requesting board.
  const { teams, isLoading: isTeamsLoading } = useTeams();
  const team = teams.find((item) => String(item.id) === String(teamId));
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

  // Columns load after the board detail request resolves.
  const {
    columns,
    isLoading: areColumnsLoading,
    isError: areColumnsError,
    isFetching: areColumnsFetching,
    refetch: refetchColumns,
  } = useColumns(team?.id, board?._id);

  if (isTeamsLoading || isBoardLoading || areColumnsLoading) {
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
                  onClick={() => setShowColumnModal(true)}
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

        <section className="board-shell" aria-label="Sprint planning board">
          {areColumnsError ? (
            <div className="board-columns-error" role="alert">
              <p>Unable to load columns. Please try again.</p>
              <button
                type="button"
                onClick={() => refetchColumns()}
                disabled={areColumnsFetching}
              >
                {areColumnsFetching ? "Retrying…" : "Retry"}
              </button>
            </div>
          ) : columns.length === 0 ? (
            <div className="board-empty-state">
              <div className="board-empty-copy">
                <h2>No columns yet</h2>
                <p>Add a column to start organizing this board.</p>
              </div>
            </div>
          ) : (
            <div className="board-columns">
              {columns.map((column) => (
                <section className="board-column" key={column._id}>
                  <div className="board-column-heading">
                    <h2>{column.name}</h2>
                    <span className="board-column-count">0</span>
                    {canManageBoard && (
                      <button
                        type="button"
                        aria-label={`Delete ${column.name} column`}
                      >
                        <Trash2 size={20} />
                      </button>
                    )}
                  </div>
                  <div className="board-card-list">
                    <button className="board-add-card" type="button">
                      <Plus size={22} /> Add card
                    </button>
                  </div>
                </section>
              ))}
            </div>
          )}
        </section>
      </main>
      {showColumnModal && team && board && (
        <NewColumnModal
          teamId={team.id}
          boardId={board._id}
          onClose={() => setShowColumnModal(false)}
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
