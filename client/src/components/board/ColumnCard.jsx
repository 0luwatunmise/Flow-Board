import { useState } from "react";
import { LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { useDeleteColumn } from "../../hooks/board/useDeleteColumn";
import { useRenameColumn } from "../../hooks/board/useRenameColumn";
import { useCards } from "../../hooks/board/useCards";
import AddCardModal from "./AddCardModal";
import TaskCard from "./TaskCard";
import "./ColumnCard.css";

export default function ColumnCard({
  column,
  teamId,
  boardId,
  canManageBoard,
}) {
  const deleteColumn = useDeleteColumn(teamId, boardId, column._id);
  const renameColumn = useRenameColumn(teamId, boardId, column._id);
  const {
    cards,
    isLoading: areCardsLoading,
    isError: areCardsError,
    isFetching: areCardsFetching,
    refetch: refetchCards,
  } = useCards(teamId, boardId, column._id);
  const isDeleting = deleteColumn.isPending;
  const [isEditing, setIsEditing] = useState(false);
  const [showAddCardModal, setShowAddCardModal] = useState(false);
  const [name, setName] = useState(column.name);

  function handleDelete() {
    if (!isDeleting) {
      deleteColumn.mutate();
    }
  }

  function startEditing() {
    if (!renameColumn.isPending) {
      setName(column.name);
      setIsEditing(true);
    }
  }

  function saveName() {
    const columnName = name.trim();

    if (!columnName || columnName === column.name) {
      setName(column.name);
      setIsEditing(false);
      return;
    }

    renameColumn.mutate(columnName, {
      onSuccess: () => setIsEditing(false),
    });
  }

  function cancelEditing() {
    setName(column.name);
    setIsEditing(false);
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      cancelEditing();
    } else if (event.key === "Enter") {
      event.preventDefault();
      //Enter calls e.target.blur() instead of calling save() directly, so the save logic lives in one place (onBlur) and never runs twice
      event.currentTarget.blur();
    }
  }

  return (
    <section className="board-column">
      <div className="board-column-heading">
        {isEditing ? (
          <input
            className="board-column-name-input"
            autoFocus
            maxLength={100}
            value={name}
            disabled={renameColumn.isPending}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={saveName}
          />
        ) : (
          <h2>{column.name}</h2>
        )}
        <span className="board-column-count">{cards.length}</span>
        {canManageBoard && (
          <>
            <button
              type="button"
              onClick={startEditing}
              disabled={isEditing || renameColumn.isPending}
            >
              <Pencil size={15} />
            </button>
            <button type="button" onClick={handleDelete} disabled={isDeleting}>
              <Trash2 size={15} />
            </button>
          </>
        )}
      </div>
      <div className="board-card-list">
        {areCardsLoading ? (
          <div className="board-cards-loading" role="status" aria-label="Loading cards">
            <LoaderCircle
              className="board-cards-spinner"
              size={22}
              strokeWidth={2}
            />
          </div>
        ) : areCardsError ? (
          <div className="board-cards-error" role="alert">
            <p>Unable to load cards.</p>
            <button
              type="button"
              onClick={() => refetchCards()}
              disabled={areCardsFetching}
            >
              {areCardsFetching && (
                <LoaderCircle
                  className="board-cards-spinner"
                  size={14}
                  strokeWidth={2}
                  aria-hidden="true"
                />
              )}
              {areCardsFetching ? "Retrying…" : "Retry"}
            </button>
          </div>
        ) : (
          cards.map((card) => (
            <TaskCard
              key={card._id}
              card={card}
              teamId={teamId}
              boardId={boardId}
              columnId={column._id}
            />
          ))
        )}
        <button
          className="board-add-card"
          type="button"
          onClick={() => setShowAddCardModal(true)}
        >
          <Plus size={20} /> Add card
        </button>
      </div>
      {showAddCardModal && (
        <AddCardModal
          teamId={teamId}
          boardId={boardId}
          columnId={column._id}
          columnName={column.name}
          onClose={() => setShowAddCardModal(false)}
        />
      )}
    </section>
  );
}
