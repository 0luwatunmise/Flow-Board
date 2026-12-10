import { useState } from "react";
import { useCreateColumn } from "../../hooks/board/useCreateColumn";
import "../shared/Modal.css";

export default function NewColumnModal({ teamId, boardId, onClose }) {
  const [name, setName] = useState("");
  const createColumn = useCreateColumn(teamId, boardId);
  const isCreating = createColumn.isPending;

  function handleSubmit(event) {
    event.preventDefault();
    const columnName = name.trim();
    if (!columnName || isCreating) return;

    createColumn.mutate(columnName, { onSuccess: () => onClose?.() });
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isCreating) onClose?.();
      }}
    >
      <section
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-column-title"
      >
        <div className="modal-header">
          <h2 id="new-column-title">Create a column</h2>
        </div>
        <p>Add a column to organize work on this board.</p>
        <form onSubmit={handleSubmit}>
          <label htmlFor="new-column-name">Column name</label>
          <input
            id="new-column-name"
            autoFocus
            maxLength={100}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. To do"
            required
          />
          <div className="modal-actions">
            <button type="button" onClick={onClose} disabled={isCreating}>
              Cancel
            </button>
            <button type="submit" disabled={isCreating || !name.trim()}>
              {isCreating ? "Creating…" : "Create column"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
