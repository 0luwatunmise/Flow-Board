import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useLeaveTeam } from "../../hooks/team/useLeaveTeam";
import "../shared/Modal.css";

export default function LeaveTeamModal({
  teamId,
  isOwner,
  isLastMember,
  onClose,
}) {
  const leaveTeam = useLeaveTeam(teamId);
  const navigate = useNavigate();
  const isLeaving = leaveTeam.isPending;

  function handleConfirm() {
    if (isLeaving) return;

    leaveTeam.mutate(undefined, {
      onSuccess: () => {
        toast.success(
          isOwner && isLastMember ? "Team deleted" : "You left the team",
        );
        navigate("/", { replace: true });
      },
    });
  }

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
            onClick={handleConfirm}
            disabled={isLeaving}
          >
            {isLeaving ? "Leaving…" : "Yes"}
          </button>
        </div>
      </section>
    </div>
  );
}
