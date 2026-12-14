import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { useCreateCard } from "../../hooks/board/useCreateCard";
import "../shared/Modal.css";

export default function AddCardModal({
  teamId,
  boardId,
  columnId,
  columnName,
  onClose,
}) {
  const [description, setDescription] = useState("");
  const createCard = useCreateCard(teamId, boardId, columnId);
  const isCreating = createCard.isPending;

  function handleSubmit(event) {
    event.preventDefault();
    const cardDescription = description.trim();
    if (!cardDescription || isCreating) return;

    createCard.mutate(cardDescription, { onSuccess: () => onClose?.() });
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
        aria-labelledby="new-card-heading"
      >
        <div className="modal-header">
          <h2 id="new-card-heading">Create a card</h2>
        </div>
        <p>Add a card{columnName ? ` to ${columnName}` : ""}.</p>
        <form onSubmit={handleSubmit}>
          <label htmlFor="new-card-description">Description</label>
          <textarea
            id="new-card-description"
            autoFocus
            maxLength={5000}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Add details about this card"
            required
            disabled={isCreating}
          />
          <div className="modal-actions">
            <button type="button" onClick={onClose} disabled={isCreating}>
              Cancel
            </button>
            <button type="submit" disabled={isCreating || !description.trim()}>
              {isCreating && (
                <LoaderCircle
                  className="board-cards-spinner"
                  size={16}
                  strokeWidth={2}
                  aria-hidden="true"
                />
              )}
              {isCreating ? "Creating…" : "Create card"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
