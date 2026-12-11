import { useNavigate } from "react-router-dom";
import { useDeleteBoard } from "../../hooks/board/useDeleteBoard";
import "../shared/Modal.css";

export default function DeleteBoardModal({ teamId, boardId, onClose }) {
  const deleteBoard = useDeleteBoard(teamId, boardId);
  const navigate = useNavigate();
  const isDeleting = deleteBoard.isPending;

  function handleConfirm() {
    if (isDeleting) return;

    deleteBoard.mutate(undefined, {
      onSuccess: () => {
        navigate(`/teams/${teamId}`, { replace: true });
      },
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
        className="modal-dialog delete-board-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-board-title"
      >
        <div className="modal-header">
          <h2 id="delete-board-title">Delete board</h2>
        </div>
        <p>
          Are you sure you want to delete this board? This will also delete all
          of its columns and cards.
        </p>
        <div className="modal-actions">
          <button type="button" onClick={onClose} disabled={isDeleting}>
            Cancel
          </button>
          <button
            className="delete-board-confirm"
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
