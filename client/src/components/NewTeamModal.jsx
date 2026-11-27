import { useState } from "react";
import toast from "react-hot-toast";
import api from "../lib/axios";
import "./NewTeamModal.css";

function NewTeamModal({ onClose, onCreated }) {
  const [name, setName] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const teamName = name.trim();

    if (!teamName) {
      toast.error("Please provide a team name");
      return;
    }

    setIsCreating(true);
    try {
      const { data } = await api.post("/teams", { name: teamName });
      onCreated?.(data);
      toast.success("Team created");
      onClose?.();
    } catch (error) {
      toast.error(
        error.response?.data?.msg ||
          "Unable to create your team. Please try again.",
      );
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <div
      className="new-team-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <section className="new-team-modal">
        <div className="new-team-modal-header">
          <h2 id="new-team-title">Create a team</h2>
        </div>
        <p>Bring your team together and keep your work moving.</p>
        <form onSubmit={handleSubmit}>
          <label htmlFor="new-team-name">Team name</label>
          <input
            id="new-team-name"
            autoFocus
            maxLength={100}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Product team"
            required
          />
          <div className="new-team-modal-actions">
            <button type="button" onClick={onClose} disabled={isCreating}>
              Cancel
            </button>
            <button type="submit" disabled={isCreating || !name.trim()}>
              {isCreating ? "Creating…" : "Create team"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default NewTeamModal;
