import { useState } from "react";
import { useCreateBoard } from "../../hooks/team/useCreateBoard";
import "../shared/Modal.css";

export default function NewBoardModal({ teamId, onClose }) {
  const [name, setName] = useState("");
  const createBoard = useCreateBoard(teamId);
  const isCreating = createBoard.isPending;

  function handleSubmit(event) {
    event.preventDefault();
    const boardName = name.trim();
    if (!boardName || isCreating) return;

    createBoard.mutate(boardName, { onSuccess: () => onClose?.() });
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
        aria-labelledby="new-board-title"
      >
        <div className="modal-header">
          <h2 id="new-board-title">Create a board</h2>
        </div>
        <p>Give your team a place to organize its work.</p>
        <form onSubmit={handleSubmit}>
          <label htmlFor="new-board-name">Board name</label>
          <input
            id="new-board-name"
            autoFocus
            maxLength={100}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Sprint planning"
            required
          />
          <div className="modal-actions">
            <button type="button" onClick={onClose} disabled={isCreating}>
              Cancel
            </button>
            <button type="submit" disabled={isCreating || !name.trim()}>
              {isCreating ? "Creating…" : "Create board"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
