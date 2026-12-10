import { useState } from "react";
import { useAuthStore } from "../../store/authStore";
import getInitials from "../../utils/initials";
import { useRemoveTeamMember } from "../../hooks/team/useRemoveTeamMember";
import { useUpdateTeamMemberRole } from "../../hooks/team/useUpdateTeamMemberRole";
import "../shared/Modal.css";

export default function MemberModal({
  teamId,
  member,
  currentMemberRole,
  onClose,
}) {
  const currentUserId = useAuthStore((state) => state.user?.userId);

  const [role, setRole] = useState(member.role);
  const updateRole = useUpdateTeamMemberRole(teamId, member.userId);
  const [confirmRemoval, setConfirmRemoval] = useState(false);
  const removeMember = useRemoveTeamMember(teamId, member.userId);

  const isSelf = String(member.userId) === String(currentUserId);
  const canManageMember =
    !isSelf &&
    (currentMemberRole === "owner" ||
      (currentMemberRole === "admin" && member.role === "member"));
  const isBusy = updateRole.isPending || removeMember.isPending;

  function handleSubmit(event) {
    event.preventDefault();
    if (role !== member.role && !isBusy) {
      updateRole.mutate(role, { onSuccess: onClose });
    }
  }

  function handleRemove() {
    if (!isBusy) removeMember.mutate(undefined, { onSuccess: onClose });
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isBusy) onClose();
      }}
    >
      <section
        className="modal-dialog member-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="member-modal-title"
      >
        <div className="modal-header">
          <h2 id="member-modal-title">Team member</h2>
        </div>
        <div className="member-modal-profile">
          <span className="member-modal-avatar" aria-hidden="true">
            {getInitials(member.name)}
          </span>
          <strong>{member.name}</strong>
          <span className="member-modal-email">{member.email}</span>
          {!canManageMember && (
            <span className="member-modal-profile-role">{member.role}</span>
          )}
        </div>

        {canManageMember && (
          <>
            <form className="member-modal-role-form" onSubmit={handleSubmit}>
              <label htmlFor="member-role">Update role</label>
              <select
                id="member-role"
                value={role}
                onChange={(event) => setRole(event.target.value)}
                disabled={isBusy}
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
              <button type="submit" disabled={isBusy || role === member.role}>
                {updateRole.isPending ? "Updating…" : "Update role"}
              </button>
            </form>

            <div className="member-modal-remove">
              {confirmRemoval ? (
                <>
                  <p>Remove {member.name} from this team?</p>
                  <div className="modal-actions">
                    <button
                      type="button"
                      onClick={() => setConfirmRemoval(false)}
                      disabled={isBusy}
                    >
                      Cancel
                    </button>
                    <button
                      className="member-remove-confirm"
                      type="button"
                      onClick={handleRemove}
                      disabled={isBusy}
                    >
                      {removeMember.isPending ? "Removing…" : "Remove"}
                    </button>
                  </div>
                </>
              ) : (
                <button
                  className="member-remove-button"
                  type="button"
                  onClick={() => setConfirmRemoval(true)}
                  disabled={isBusy}
                >
                  Remove from team
                </button>
              )}
            </div>
          </>
        )}

        {!confirmRemoval && (
          <div className="modal-actions">
            <button type="button" onClick={onClose} disabled={isBusy}>
              Close
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
