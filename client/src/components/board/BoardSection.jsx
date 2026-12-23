import { LoaderCircle } from "lucide-react";
import { useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useColumns } from "../../hooks/board/useColumns";
import { useMoveColumn } from "../../hooks/board/useMoveColumn";
import { useMoveCard } from "../../hooks/board/useMoveCard";
import ColumnCard from "./ColumnCard";
import { DndContext, closestCorners } from "@dnd-kit/core";
import {
  arrayMove,
  horizontalListSortingStrategy,
  SortableContext,
} from "@dnd-kit/sortable";
import { useAuthStore } from "../../store/authStore";
import { queryKeys } from "../../utils/queryKeys";
import "./BoardSection.css";

// Card lists are separate TanStack Query caches. Drag-over moves cards between
// those caches for live cross-column feedback; drag-end persists the final
// position. Cancelled or unsaved drags invalidate affected lists to restore
// server state.

export default function BoardSection({ teamId, boardId, canManageBoard }) {
  const { columns, isLoading, isError, isFetching, refetch } = useColumns(
    teamId,
    boardId,
  );

  const moveColumn = useMoveColumn(teamId, boardId);
  const moveCard = useMoveCard(teamId, boardId);
  const queryClient = useQueryClient();
  const userId = useAuthStore.getState().user?.userId;

  const columnDragDisabled = !canManageBoard || moveColumn.isPending;
  const cardDragDisabled = moveColumn.isPending || moveCard.isPending;

  // Drag state is ref-backed because hover/crossing updates can happen rapidly
  // and should not trigger a render. Source column is immutable; current
  // column and crossed track optimistic cache edits.
  const dragCard = useRef(null);

  const cardsKey = (colId) => queryKeys.cards(userId, teamId, boardId, colId);

  const refreshCardLists = (...colIds) => {
    [...new Set(colIds)].forEach((colId) =>
      queryClient.invalidateQueries({ queryKey: cardsKey(colId) }),
    );
  };

  // Filter mixed column/card targets by active type. This prevents nested cards
  // from competing with column drags and gives card drags a column fallback.
  const boardCollisionDetection = (args) => {
    const activeType = args.active.data.current?.type;
    const targetTypes =
      activeType === "column"
        ? ["column"] // a column can only be dropped on other columns
        : activeType === "card"
          ? ["card", "column"] // a card can land on a card or an empty column
          : [];
    const containers = args.droppableContainers.filter((container) =>
      targetTypes.includes(container.data.current?.type),
    );

    return closestCorners({
      ...args,
      droppableContainers: containers,
    });
  };

  const handleDragStart = ({ active }) => {
    if (active.data.current?.type !== "card") return;

    const columnId = active.data.current.columnId;
    dragCard.current = {
      sourceColId: columnId,
      currentColId: columnId,
      crossed: false,
      initialIndex: null,
    };

    // Capture the source index once; drag-over can alter cache order while the
    // card crosses columns.
    const sourceCards = queryClient.getQueryData(cardsKey(columnId)) ?? [];
    dragCard.current.initialIndex = sourceCards.findIndex(
      (card) => card._id === active.id,
    );
  };

  const handleDragOver = ({ active, over }) => {
    if (!over || active.data.current?.type !== "card" || !dragCard.current) {
      return;
    }

    const overType = over.data.current?.type;
    const targetColId =
      overType === "card"
        ? over.data.current.columnId
        : overType === "column"
          ? over.id
          : null;
    if (!targetColId) return;

    // If the card is already in the target column, no cache updates are needed.
    const sourceColId = dragCard.current.currentColId;
    if (sourceColId === targetColId) return;

    // get the current card lists for the source and target columns, and update them optimistically
    const sourceKey = cardsKey(sourceColId);
    const targetKey = cardsKey(targetColId);
    const sourceCards = queryClient.getQueryData(sourceKey) ?? [];
    const targetCards = queryClient.getQueryData(targetKey) ?? [];

    const movedCard = sourceCards.find((card) => card._id === active.id);
    if (!movedCard) return;

    queryClient.setQueryData(
      sourceKey,
      sourceCards.filter((card) => card._id !== active.id),
    );

    const overIndex =
      overType === "card"
        ? targetCards.findIndex((card) => card._id === over.id)
        : targetCards.length;
    const insertIndex = overIndex < 0 ? targetCards.length : overIndex;

    // a copy of the target cards with the moved card inserted at the new index
    const nextTargetCards = [...targetCards];
    nextTargetCards.splice(insertIndex, 0, movedCard);
    queryClient.setQueryData(targetKey, nextTargetCards);

    dragCard.current.currentColId = targetColId;
    dragCard.current.crossed = true;
  };

  const handleColumnDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;

    const overColumnId =
      over.data.current?.type === "column"
        ? over.id
        : over.data.current?.type === "card"
          ? over.data.current.columnId
          : null;
    if (!overColumnId) return;

    const oldIndex = columns.findIndex((column) => column._id === active.id);
    const newIndex = columns.findIndex((column) => column._id === overColumnId);
    if (oldIndex < 0 || newIndex < 0) return;

    // Derive API neighbours from the resulting local order.
    const reorderedColumns = arrayMove(columns, oldIndex, newIndex);

    moveColumn.mutate({
      columnId: active.id,
      prevColId: reorderedColumns[newIndex - 1]?._id ?? null, // null = first
      nextColId: reorderedColumns[newIndex + 1]?._id ?? null, // null = last
      reorderedColumns,
    });
  };

  const handleCardDragEnd = ({ active, over }) => {
    // clear the active drag state after copying it into local variables for the mutation.
    // If the drag was cancelled, the state is used to refresh affected caches.
    const drag = dragCard.current;
    dragCard.current = null;
    if (!drag) return;

    const { sourceColId, currentColId: targetColId, crossed } = drag;

    if (!over) {
      if (crossed) refreshCardLists(sourceColId, targetColId);
      return;
    }

    const sourceCards = queryClient.getQueryData(cardsKey(sourceColId)) ?? [];
    const targetCards = queryClient.getQueryData(cardsKey(targetColId)) ?? [];

    const oldIndex = targetCards.findIndex((card) => card._id === active.id);
    if (oldIndex < 0) return;

    // Resolve the final target index, with the dragged card itself
    // preserving the optimistic position established during drag-over.
    let newIndex = oldIndex;
    if (over.id !== active.id) {
      if (over.data.current?.type === "card") {
        const overIndex = targetCards.findIndex((card) => card._id === over.id);
        if (overIndex >= 0) newIndex = overIndex;
      } else {
        newIndex = targetCards.length - 1;
      }
    }

    const sameColumn = sourceColId === targetColId;
    const noOp =
      sameColumn &&
      drag.initialIndex >= 0 &&
      newIndex === drag.initialIndex;

    if (noOp) {
      if (crossed) refreshCardLists(sourceColId, targetColId);
      return;
    }

    let reorderedTargetCards = targetCards;
    if (sameColumn && newIndex !== oldIndex) {
      reorderedTargetCards = arrayMove(targetCards, oldIndex, newIndex);
    }

    moveCard.mutate({
      cardId: active.id,
      sourceColId,
      targetColId,
      prevCardId: reorderedTargetCards[newIndex - 1]?._id ?? null,
      nextCardId: reorderedTargetCards[newIndex + 1]?._id ?? null,
      reorderedSourceCards: sameColumn ? reorderedTargetCards : sourceCards,
      reorderedTargetCards,
    });
  };

  const handleDragEnd = (event) => {
    const type = event.active.data.current?.type;

    if (type === "column") {
      handleColumnDragEnd(event);
    } else if (type === "card") {
      handleCardDragEnd(event);
    }
  };

  const handleDragCancel = () => {
    const drag = dragCard.current;
    dragCard.current = null;
    if (drag?.crossed) {
      refreshCardLists(drag.sourceColId, drag.currentColId);
    }
  };

  if (isLoading) {
    return (
      <section className="board-shell" role="status">
        <div className="board-section-loading">
          <LoaderCircle
            className="board-section-spinner"
            size={32}
            strokeWidth={2}
          />
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="board-shell">
        <div className="board-columns-error" role="alert">
          <p>Unable to load columns. Please try again.</p>
          <button type="button" onClick={() => refetch()} disabled={isFetching}>
            {isFetching ? "Retrying…" : "Retry"}
          </button>
        </div>
      </section>
    );
  }

  if (columns.length === 0) {
    return (
      <section className="board-shell">
        <div className="board-empty-state">
          <div className="board-empty-copy">
            <h2>No columns yet</h2>
            <p>Add a column to start organizing this board.</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <DndContext
      collisionDetection={boardCollisionDetection}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <section className="board-shell">
        <div className="board-columns">
          {/* dnd-kit sortable ids map to Mongo `_id` values. */}
          <SortableContext
            items={columns.map((column) => column._id)}
            strategy={horizontalListSortingStrategy}
          >
            {columns.map((column) => (
              <ColumnCard
                key={column._id}
                column={column}
                teamId={teamId}
                boardId={boardId}
                canManageBoard={canManageBoard}
                dragDisabled={columnDragDisabled}
                cardDragDisabled={cardDragDisabled}
              />
            ))}
          </SortableContext>
        </div>
      </section>
    </DndContext>
  );
}
