import { useState } from "react";
import { CalendarDays, Trash2 } from "lucide-react";
import dayjs from "dayjs";
import { useDeleteCard } from "../../hooks/board/useDeleteCard";
import { useUpdateCard } from "../../hooks/board/useUpdateCard";
import { useAuthStore } from "../../store/authStore";
import getInitials from "../../utils/initials";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import "./TaskCard.css";

export default function TaskCard({
  card,
  teamId,
  boardId,
  columnId,
  dragDisabled,
}) {
  const deleteCard = useDeleteCard(teamId, boardId, columnId, card._id);
  const updateCard = useUpdateCard(teamId, boardId, columnId, card._id);
  const currentUserId = useAuthStore((state) => state.user?.userId);
  const creatorName = card.createdBy.name;
  const [isEditing, setIsEditing] = useState(false);
  const [description, setDescription] = useState(card.description);
  const isCurrentUser = String(card.createdBy._id) === String(currentUserId);
  const createdDate = card.createdAt
    ? dayjs(card.createdAt).format("MMM D")
    : null;

  function handleDelete() {
    if (!deleteCard.isPending) {
      deleteCard.mutate();
    }
  }

  function startEditing() {
    if (!updateCard.isPending) {
      setDescription(card.description);
      setIsEditing(true);
    }
  }

  function saveDescription() {
    // The unchanged/empty cases cancel editing without sending a request.
    const cardDescription = description.trim();

    if (!cardDescription || cardDescription === card.description) {
      setDescription(card.description);
      setIsEditing(false);
      return;
    }

    updateCard.mutate(cardDescription, {
      onSuccess: () => setIsEditing(false),
    });
  }

  function cancelEditing() {
    setDescription(card.description);
    setIsEditing(false);
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      cancelEditing();
    } else if (event.key === "Enter") {
      event.preventDefault();
      event.currentTarget.blur();
    }
  }

  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({
      id: card._id,
      data: { type: "card", columnId },
      disabled: dragDisabled,
    });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  return (
    <article
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      style={style}
      className="task-card"
    >
      <div className="task-card-title-row">
        {isEditing ? (
          <textarea
            className="task-card-description-input"
            autoFocus
            maxLength={5000}
            value={description}
            disabled={updateCard.isPending}
            onChange={(event) => setDescription(event.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={saveDescription}
          />
        ) : (
          <h3
            className="task-card-description"
            role="button"
            tabIndex={0}
            onClick={startEditing}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                startEditing();
              }
            }}
          >
            {card.description}
          </h3>
        )}
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleteCard.isPending}
          title="Delete card"
        >
          <Trash2 size={15} />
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
          >
            {getInitials(creatorName)}
          </span>
        )}
      </div>
    </article>
  );
}
