import "../shared/Modal.css";

export default function LeaveTeamModal({ onClose, onConfirm, isLeaving }) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isLeaving) onClose();
      }}
    >
      <section
        className="modal-dialog leave-team-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="leave-team-title"
      >
        <div className="modal-header">
          <h2 id="leave-team-title">Leave team</h2>
        </div>
        <p>Are you sure you want to leave this team?</p>
        <div className="modal-actions">
          <button type="button" onClick={onClose} disabled={isLeaving}>
            No
          </button>
          <button
            className="leave-team-confirm"
            type="button"
            onClick={onConfirm}
            disabled={isLeaving}
          >
            {isLeaving ? "Leaving…" : "Yes"}
          </button>
        </div>
      </section>
    </div>
  );
}
