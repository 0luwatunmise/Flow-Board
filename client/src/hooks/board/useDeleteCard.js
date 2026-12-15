import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../lib/axios";
import { useAuthStore } from "../../store/authStore";
import { queryKeys } from "../../utils/queryKeys";

export function useDeleteCard(teamId, boardId, columnId, cardId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await api.delete(`/teams/${teamId}/boards/${boardId}/cards/${cardId}`);
    },
    onSuccess: () => {
      // Delete mutations invalidate the same card key used by useCards.
      const userId = useAuthStore.getState().user?.userId;
      queryClient.invalidateQueries({
        queryKey: queryKeys.teams(userId),
      });
      // Refresh dashboard/team activity, the team board summary, and cards.
      queryClient.invalidateQueries({
        queryKey: queryKeys.boards(userId, teamId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.cards(userId, teamId, boardId, columnId),
      });
      toast.success("Card deleted");
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.msg ||
          "Unable to delete this card. Please try again.",
      );
    },
  });
}
