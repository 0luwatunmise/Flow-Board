import { LoaderCircle } from "lucide-react";
import { useColumns } from "../../hooks/board/useColumns";
import { useMoveColumn } from "../../hooks/board/useMoveColumn";
import ColumnCard from "./ColumnCard";
import { DndContext, closestCorners } from "@dnd-kit/core";
import {
  arrayMove,
  horizontalListSortingStrategy,
  SortableContext,
} from "@dnd-kit/sortable";
import "./BoardSection.css";

export default function BoardSection({ teamId, boardId, canManageBoard }) {
  // BoardSection owns column loading and rendering, keeping Board.jsx focused
  // on page identity, header actions, and board-level modals.
  const { columns, isLoading, isError, isFetching, refetch } = useColumns(
    teamId,
    boardId,
  );

  const moveColumn = useMoveColumn(teamId, boardId);
  const dragDisabled = !canManageBoard || moveColumn.isPending;

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const oldIndex = columns.findIndex((column) => column._id === active.id);
    const newIndex = columns.findIndex((column) => column._id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;

    const reorderedColumns = arrayMove(columns, oldIndex, newIndex);

    // The move API identifies the destination by the columns adjacent to the
    // moved column in the resulting order.
    moveColumn.mutate({
      columnId: active.id,
      prevColId: reorderedColumns[newIndex - 1]?._id ?? null,
      nextColId: reorderedColumns[newIndex + 1]?._id ?? null,
      reorderedColumns,
    });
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
    <DndContext collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
      <section className="board-shell">
        <div className="board-columns">
          <SortableContext
            items={columns.map((column) => column._id)}
            strategy={horizontalListSortingStrategy}
          >
            {columns.map((column) => (
              <ColumnCard
                key={column._id}
                id={column._id}
                column={column}
                teamId={teamId}
                boardId={boardId}
                canManageBoard={canManageBoard}
                dragDisabled={dragDisabled}
              />
            ))}
          </SortableContext>
        </div>
      </section>
    </DndContext>
  );
}
