import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../lib/axios";
import { useAuthStore } from "../../store/authStore";
import { queryKeys } from "../../utils/queryKeys";

export function useCreateCard(teamId, boardId, columnId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (description) => {
      // The column route creates the card and assigns its end position.
      const { data } = await api.post(
        `/teams/${teamId}/boards/${boardId}/columns/${columnId}/cards`,
        { description },
      );
      return data.card;
    },
    onSuccess: () => {
      const userId = useAuthStore.getState().user?.userId;
      // Refresh the team board summary and only the column's card list.
      queryClient.invalidateQueries({
        queryKey: queryKeys.boards(userId, teamId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.cards(userId, teamId, boardId, columnId),
      });
      toast.success("Card created");
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.msg ||
          "Unable to create this card. Please try again.",
      );
    },
  });
}
