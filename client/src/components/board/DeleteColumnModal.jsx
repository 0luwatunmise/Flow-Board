import { useDeleteColumn } from "../../hooks/board/useDeleteColumn";
import "../shared/Modal.css";

export default function DeleteColumnModal({
  teamId,
  boardId,
  column,
  onClose,
}) {
  const deleteColumn = useDeleteColumn(teamId, boardId, column._id);
  const isDeleting = deleteColumn.isPending;

  function handleConfirm() {
    if (isDeleting) return;

    deleteColumn.mutate(undefined, {
      onSuccess: () => onClose(),
    });
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isDeleting) onClose();
      }}
    >
      <section
        className="modal-dialog delete-column-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-column-title"
      >
        <div className="modal-header">
          <h2 id="delete-column-title">Delete column</h2>
        </div>
        <p>
          Are you sure you want to delete <strong>{column.name}</strong>? This
          will also delete all cards in this column.
        </p>
        <div className="modal-actions">
          <button type="button" onClick={onClose} disabled={isDeleting}>
            Cancel
          </button>
          <button
            className="delete-column-confirm"
            type="button"
            onClick={handleConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? "Deleting…" : "Delete"}
          </button>
        </div>
      </section>
    </div>
  );
}
