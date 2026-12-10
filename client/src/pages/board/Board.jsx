import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Trash2,
} from "lucide-react";
import NavBar from "../../components/shared/NavBar";
import RouteLoading from "../../components/shared/RouteLoading";
import { useBoard } from "../../hooks/board/useBoard";
import { useColumns } from "../../hooks/board/useColumns";
import { useTeams } from "../../hooks/shared/useTeams";
import "./Board.css";

export default function Board() {
  const { teamId, boardId } = useParams();
  const {
    columns,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useColumns(teamId, boardId);
  const {
    board,
    isLoading: isBoardLoading,
    isError: isBoardError,
    isFetching: isBoardFetching,
    refetch: refetchBoard,
  } = useBoard(teamId, boardId);
  const {
    teams,
    isLoading: areTeamsLoading,
    isError: areTeamsError,
    isFetching: areTeamsFetching,
    refetch: refetchTeams,
  } = useTeams();
  const team = teams.find((item) => String(item.id) === String(teamId));

  if (isLoading || isBoardLoading || areTeamsLoading) return <RouteLoading />;

  return (
    <div className="board-page">
      <NavBar />
      <main className="board-main">
        <Link
          className="board-back-link"
          to={teamId ? `/teams/${teamId}` : "/"}
        >
          <ArrowLeft size={17} /> Team
        </Link>
        <header className="board-header">
          <div className="board-heading">
            <h1>{board?.name || "Board"}</h1>
            <p>{team?.name || "Team"}</p>
          </div>
          <div className="board-header-right">
            <button className="board-delete" type="button">
              <Trash2 size={16} /> Delete
            </button>
          </div>
        </header>

        {(isBoardError || areTeamsError || !board || !team) && (
          <div className="board-detail-error" role="alert">
            <p>Unable to load this board and team. Please try again.</p>
            <button
              type="button"
              onClick={() => {
                if (isBoardError || !board) refetchBoard();
                if (areTeamsError || !team) refetchTeams();
              }}
              disabled={isBoardFetching || areTeamsFetching}
            >
              {isBoardFetching || areTeamsFetching ? "Retrying…" : "Retry"}
            </button>
          </div>
        )}

        <section className="board-shell" aria-label="Sprint planning board">
          {isError ? (
            <div className="board-columns-error" role="alert">
              <p>Unable to load columns. Please try again.</p>
              <button
                type="button"
                onClick={() => refetch()}
                disabled={isFetching}
              >
                {isFetching ? "Retrying…" : "Retry"}
              </button>
            </div>
          ) : (
            columns.length === 0 ? (
              <div className="board-empty-state">
                <div className="board-empty-copy">
                  <h2>No columns yet</h2>
                  <p>Add a column to start organizing this board.</p>
                </div>
                <button className="board-empty-add-column" type="button">
                  <Plus size={16} /> Add column
                </button>
              </div>
            ) : (
              <div className="board-columns">
                {columns.map((column) => (
                  <section className="board-column" key={column._id}>
                    <div className="board-column-heading">
                      <h2>{column.name}</h2>
                      <span className="board-column-count">0</span>
                      <button
                        type="button"
                        aria-label={`Delete ${column.name} column`}
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                    <div className="board-card-list">
                      <button className="board-add-card" type="button">
                        <Plus size={22} /> Add card
                      </button>
                    </div>
                  </section>
                ))}
                <button className="board-add-column" type="button">
                  <Plus size={18} />
                  <span>Add column</span>
                </button>
              </div>
            )
          )}
        </section>
      </main>
    </div>
  );
}
