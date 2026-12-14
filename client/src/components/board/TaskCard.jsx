import { CalendarDays, LoaderCircle, Trash2 } from "lucide-react";
import dayjs from "dayjs";
import { useDeleteCard } from "../../hooks/board/useDeleteCard";
import { useAuthStore } from "../../store/authStore";
import getInitials from "../../utils/initials";
import "./TaskCard.css";

export default function TaskCard({
  card,
  teamId,
  boardId,
  columnId,
}) {
  const deleteCard = useDeleteCard(teamId, boardId, columnId, card._id);
  const currentUserId = useAuthStore((state) => state.user?.userId);
  const creatorName = card.createdBy.name;
  const isCurrentUser =
    String(card.createdBy._id) === String(currentUserId);
  const createdDate = card.createdAt
    ? dayjs(card.createdAt).format("MMM D")
    : null;

  function handleDelete() {
    if (!deleteCard.isPending) {
      deleteCard.mutate();
    }
  }

  return (
    <article className="task-card">
      <div className="task-card-title-row">
        <h3>{card.description}</h3>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleteCard.isPending}
          aria-label="Delete card"
          title="Delete card"
        >
          {deleteCard.isPending ? (
            <LoaderCircle
              className="task-card-spinner"
              size={16}
              strokeWidth={2}
            />
          ) : (
            <Trash2 size={16} />
          )}
        </button>
      </div>
      <div className="task-card-meta">
        {createdDate ? (
          <span className="task-due">
            <CalendarDays size={15} />
            {createdDate}
          </span>
        ) : (
          <span />
        )}
        {creatorName && (
          <span
            className={`task-card-avatar${isCurrentUser ? " is-current" : ""}`}
            title={creatorName}
            aria-label={`Created by ${creatorName}`}
          >
            {getInitials(creatorName)}
          </span>
        )}
      </div>
    </article>
  );
}
