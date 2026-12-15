
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../lib/axios";
import { useAuthStore } from "../../store/authStore";
import { queryKeys } from "../../utils/queryKeys";

export function useCreateColumn(teamId, boardId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (columnName) => {
      const { data } = await api.post(
        `/teams/${teamId}/boards/${boardId}/columns`,
        { name: columnName },
      );
      return data.column;
    },
    onSuccess: () => {
      const userId = useAuthStore.getState().user?.userId;
      queryClient.invalidateQueries({
        queryKey: queryKeys.teams(userId),
      });
      // Board content changed, so refresh the dashboard team summary,
      // team board summary, and the board's column list.
      queryClient.invalidateQueries({
        queryKey: queryKeys.boards(userId, teamId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.columns(userId, teamId, boardId),
      });
      toast.success("Column created");
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.msg ||
          "Unable to create this column. Please try again.",
      );
    },
  });
}
