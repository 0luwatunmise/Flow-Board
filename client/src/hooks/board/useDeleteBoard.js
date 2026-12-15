import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../lib/axios";
import { useAuthStore } from "../../store/authStore";
import { queryKeys } from "../../utils/queryKeys";

export function useDeleteBoard(teamId, boardId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await api.delete(`/teams/${teamId}/boards/${boardId}`);
    },
    onSuccess: () => {
      const userId = useAuthStore.getState().user?.userId;
      queryClient.invalidateQueries({
        queryKey: queryKeys.teams(userId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.boards(userId, teamId),
      });
      queryClient.removeQueries({
        queryKey: queryKeys.board(userId, teamId, boardId),
      });
      toast.success("Board deleted");
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.msg ||
          "Unable to delete this board. Please try again.",
      );
    },
  });
}
