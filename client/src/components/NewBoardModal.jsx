import { useState } from "react";
import toast from "react-hot-toast";
import api from "../lib/axios";
import "./Modal.css";

export default function NewBoardModal({ teamId, onClose, onCreated }) {
  const [name, setName] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const boardName = name.trim();
    if (!boardName || isCreating) return;

    setIsCreating(true);
    try {
      const { data } = await api.post(`/teams/${teamId}/boards`, { name: boardName });
      onCreated?.(data.board);
      toast.success("Board created");
      onClose?.();
    } catch (error) {
      toast.error(error.response?.data?.msg || "Unable to create your board. Please try again.");
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !isCreating) onClose?.();
    }}>
      <section className="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="new-board-title">
        <div className="modal-header"><h2 id="new-board-title">Create a board</h2></div>
        <p>Give your team a place to organize its work.</p>
        <form onSubmit={handleSubmit}>
          <label htmlFor="new-board-name">Board name</label>
          <input id="new-board-name" autoFocus maxLength={100} value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Sprint planning" required />
          <div className="modal-actions">
            <button type="button" onClick={onClose} disabled={isCreating}>Cancel</button>
            <button type="submit" disabled={isCreating || !name.trim()}>{isCreating ? "Creating…" : "Create board"}</button>
          </div>
        </form>
      </section>
    </div>
  );
}
