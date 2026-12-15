import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../lib/axios";
import { useAuthStore } from "../../store/authStore";
import { queryKeys } from "../../utils/queryKeys";

export function useUpdateCard(teamId, boardId, columnId, cardId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (description) => {
      const { data } = await api.patch(
        `/teams/${teamId}/boards/${boardId}/cards/${cardId}`,
        { description },
      );
      return data.card;
    },
    onSuccess: () => {
      // Refresh the list instead of manually merging nested card state.
      const userId = useAuthStore.getState().user?.userId;
      // Board content changed, so both the team summary and card list refresh.
      queryClient.invalidateQueries({
        queryKey: queryKeys.boards(userId, teamId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.cards(userId, teamId, boardId, columnId),
      });
      toast.success("Card updated");
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.msg ||
          "Unable to update this card. Please try again.",
      );
    },
  });
}
