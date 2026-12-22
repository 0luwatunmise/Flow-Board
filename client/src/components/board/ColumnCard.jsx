import { useState } from "react";
import {
  GripVertical,
  LoaderCircle,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useRenameColumn } from "../../hooks/board/useRenameColumn";
import { useCards } from "../../hooks/board/useCards";
import AddCardModal from "./AddCardModal";
import DeleteColumnModal from "./DeleteColumnModal";
import TaskCard from "./TaskCard";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import "./ColumnCard.css";

export default function ColumnCard({
  column,
  teamId,
  boardId,
  canManageBoard,
  dragDisabled,
  cardDragDisabled,
}) {
  const renameColumn = useRenameColumn(teamId, boardId, column._id);
  const {
    cards,
    isLoading: areCardsLoading,
    isError: areCardsError,
    isFetching: areCardsFetching,
    refetch: refetchCards,
  } = useCards(teamId, boardId, column._id);
  const [isEditing, setIsEditing] = useState(false);
  const [showAddCardModal, setShowAddCardModal] = useState(false);
  const [showDeleteColumnModal, setShowDeleteColumnModal] = useState(false);
  const [name, setName] = useState(column.name);

  function startEditing() {
    if (!renameColumn.isPending) {
      setName(column.name);
      setIsEditing(true);
    }
  }

  function saveName() {
    const columnName = name.trim();

    if (!columnName || columnName === column.name) {
      setName(column.name);
      setIsEditing(false);
      return;
    }

    renameColumn.mutate(columnName, {
      onSuccess: () => setIsEditing(false),
    });
  }

  function cancelEditing() {
    setName(column.name);
    setIsEditing(false);
  }

  function handleKeyDown(event) {
    // Enter saves through blur so save logic executes once, in onBlur.
    if (event.key === "Escape") {
      event.preventDefault();
      cancelEditing();
    } else if (event.key === "Enter") {
      event.preventDefault();
      event.currentTarget.blur();
    }
  }

  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
  } = useSortable({
    id: column._id,
    data: { type: "column", columnId: column._id },
    disabled: dragDisabled,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  return (
    <section
      ref={setNodeRef}
      style={style}
      className="board-column"
    >
      <div className="board-column-heading">
        {canManageBoard && (
          <button
            ref={setActivatorNodeRef}
            type="button"
            className="board-column-drag-handle"
            title="Drag column"
            disabled={dragDisabled}
            {...attributes}
            {...listeners}
          >
            <GripVertical size={16} />
          </button>
        )}
        {isEditing ? (
          <input
            className="board-column-name-input"
            autoFocus
            maxLength={100}
            value={name}
            disabled={renameColumn.isPending}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={saveName}
          />
        ) : (
          <h2>{column.name}</h2>
        )}
        <span className="board-column-count">{cards.length}</span>
        {canManageBoard && (
          <>
            <button
              type="button"
              onClick={startEditing}
              disabled={isEditing || renameColumn.isPending}
            >
              <Pencil size={15} />
            </button>
            <button
              type="button"
              onClick={() => setShowDeleteColumnModal(true)}
              title="Delete column"
            >
              <Trash2 size={15} />
            </button>
          </>
        )}
      </div>

      <SortableContext
        items={cards.map((card) => card._id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="board-card-list">
          {areCardsLoading ? (
            <div className="board-cards-loading" role="status">
              <LoaderCircle
                className="board-cards-spinner"
                size={22}
                strokeWidth={2}
              />
            </div>
          ) : areCardsError ? (
            <div className="board-cards-error" role="alert">
              <p>Unable to load cards.</p>
              <button
                type="button"
                onClick={() => refetchCards()}
                disabled={areCardsFetching}
              >
                {areCardsFetching ? "Retrying…" : "Retry"}
              </button>
            </div>
          ) : (
            cards.map((card) => (
              <TaskCard
                key={card._id}
                card={card}
                teamId={teamId}
                boardId={boardId}
                columnId={column._id}
                dragDisabled={cardDragDisabled}
              />
            ))
          )}
          <button
            className="board-add-card"
            type="button"
            onClick={() => setShowAddCardModal(true)}
          >
            <Plus size={20} /> Add card
          </button>
        </div>
      </SortableContext>

      {showAddCardModal && (
        <AddCardModal
          teamId={teamId}
          boardId={boardId}
          columnId={column._id}
          columnName={column.name}
          onClose={() => setShowAddCardModal(false)}
        />
      )}
      {showDeleteColumnModal && (
        <DeleteColumnModal
          teamId={teamId}
          boardId={boardId}
          column={column}
          onClose={() => setShowDeleteColumnModal(false)}
        />
      )}
    </section>
  );
}
