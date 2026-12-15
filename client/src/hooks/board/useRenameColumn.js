import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../lib/axios";
import { useAuthStore } from "../../store/authStore";
import { queryKeys } from "../../utils/queryKeys";

export function useRenameColumn(teamId, boardId, columnId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (columnName) => {
      const { data } = await api.patch(
        `/teams/${teamId}/boards/${boardId}/columns/${columnId}`,
        { name: columnName },
      );
      return data.column;
    },
    onSuccess: () => {
      const userId = useAuthStore.getState().user?.userId;
      queryClient.invalidateQueries({
        queryKey: queryKeys.teams(userId),
      });
      // Renaming refreshes dashboard/team activity and the current columns.
      queryClient.invalidateQueries({
        queryKey: queryKeys.boards(userId, teamId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.columns(userId, teamId, boardId),
      });
      toast.success("Column renamed");
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.msg ||
          "Unable to rename this column. Please try again.",
      );
    },
  });
}
