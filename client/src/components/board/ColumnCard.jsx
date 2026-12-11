import { Plus, Trash2 } from "lucide-react";
import { useDeleteColumn } from "../../hooks/board/useDeleteColumn";

export default function ColumnCard({
  column,
  teamId,
  boardId,
  canManageBoard,
}) {
  const deleteColumn = useDeleteColumn(teamId, boardId, column._id);
  const isDeleting = deleteColumn.isPending;

  function handleDelete() {
    if (!isDeleting) {
      deleteColumn.mutate();
    }
  }

  return (
    <section className="board-column">
      <div className="board-column-heading">
        <h2>{column.name}</h2>
        <span className="board-column-count">0</span>
        {canManageBoard && (
          <button
            type="button"
            aria-label={`Delete ${column.name} column`}
            onClick={handleDelete}
            disabled={isDeleting}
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
  );
}
