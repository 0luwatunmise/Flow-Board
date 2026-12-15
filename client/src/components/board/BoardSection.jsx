import { LoaderCircle } from "lucide-react";
import { useColumns } from "../../hooks/board/useColumns";
import ColumnCard from "./ColumnCard";
import "./BoardSection.css";

export default function BoardSection({
  teamId,
  boardId,
  canManageBoard,
}) {
  // BoardSection owns column loading and rendering, keeping Board.jsx focused
  // on page identity, header actions, and board-level modals.
  const {
    columns,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useColumns(teamId, boardId);

  if (isLoading) {
    return (
      <section className="board-shell" role="status" aria-label="Loading board">
        <div className="board-section-loading">
          <LoaderCircle
            className="board-section-spinner"
            size={32}
            strokeWidth={2}
          />
        </div>
      </section>
    );
  }

  return (
    <section className="board-shell">
      {isError ? (
        <div className="board-columns-error" role="alert">
          <p>Unable to load columns. Please try again.</p>
          <button type="button" onClick={() => refetch()} disabled={isFetching}>
            {isFetching ? "Retrying…" : "Retry"}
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
            <ColumnCard
              key={column._id}
              column={column}
              teamId={teamId}
              boardId={boardId}
              canManageBoard={canManageBoard}
            />
          ))}
        </div>
      )}
    </section>
  );
}
