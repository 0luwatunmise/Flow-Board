import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../lib/axios";
import { useAuthStore } from "../../store/authStore";
import { queryKeys } from "../../utils/queryKeys";

export function useDeleteColumn(teamId, boardId, columnId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await api.delete(
        `/teams/${teamId}/boards/${boardId}/columns/${columnId}`,
      );
    },
    onSuccess: () => {
      const userId = useAuthStore.getState().user?.userId;
      queryClient.invalidateQueries({
        queryKey: queryKeys.teams(userId),
      });
      // Deleting cascades to cards, so refresh team, board-summary, and
      // column/card caches.
      queryClient.invalidateQueries({
        queryKey: queryKeys.boards(userId, teamId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.columns(userId, teamId, boardId),
      });
      toast.success("Column deleted");
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.msg ||
          "Unable to delete this column. Please try again.",
      );
    },
  });
}
