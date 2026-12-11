import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useDeleteColumn } from "../../hooks/board/useDeleteColumn";
import { useRenameColumn } from "../../hooks/board/useRenameColumn";

export default function ColumnCard({
  column,
  teamId,
  boardId,
  canManageBoard,
}) {
  const deleteColumn = useDeleteColumn(teamId, boardId, column._id);
  const renameColumn = useRenameColumn(teamId, boardId, column._id);
  const isDeleting = deleteColumn.isPending;
  const [isEditing, setIsEditing] = useState(false);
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
      event.currentTarget.blur();
    }
  }

  return (
    <section className="board-column">
      <div className="board-column-heading">
        {isEditing ? (
          <input
            className="board-column-name-input"
            aria-label={`Rename ${column.name} column`}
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
        <span className="board-column-count">0</span>
        {canManageBoard && (
          <>
            <button
              type="button"
              aria-label={`Rename ${column.name} column`}
              onClick={startEditing}
              disabled={isEditing || renameColumn.isPending}
            >
              <Pencil size={15} />
            </button>
            <button
              type="button"
              aria-label={`Delete ${column.name} column`}
              onClick={handleDelete}
              disabled={isDeleting}
            >
              <Trash2 size={15} />
            </button>
          </>
        )}
      </div>
      <div className="board-card-list">
        <button className="board-add-card" type="button">
          <Plus size={20} /> Add card
        </button>
      </div>
    </section>
  );
}
