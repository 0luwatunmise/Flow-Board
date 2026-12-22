import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../lib/axios";
import { useAuthStore } from "../../store/authStore";
import { queryKeys } from "../../utils/queryKeys";

export function useMoveColumn(teamId, boardId) {
  const queryClient = useQueryClient();
  const userId = useAuthStore.getState().user?.userId;

  return useMutation({
    mutationFn: async ({ columnId, prevColId, nextColId }) => {
      const { data } = await api.patch(
        `/teams/${teamId}/boards/${boardId}/columns/${columnId}/move`,
        { prevColId, nextColId },
      );
      return data.column;
    },

    onMutate: async ({ reorderedColumns }) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.columns(userId, teamId, boardId),
      });
      const previous = queryClient.getQueryData(
        queryKeys.columns(userId, teamId, boardId),
      );
      queryClient.setQueryData(
        queryKeys.columns(userId, teamId, boardId),
        reorderedColumns,
      );
      return { previous };
    },

    onSuccess: () => {
      toast.success("Column moved successfully.");
    },

    onError: (error, _variables, context) => {
      queryClient.setQueryData(
        queryKeys.columns(userId, teamId, boardId),
        context?.previous,
      );
      toast.error(
        error.response?.data?.msg ||
          "Unable to move this column. Please try again.",
      );
    },

    onSettled: () => {
      return Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.teams(userId),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.boards(userId, teamId),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.columns(userId, teamId, boardId),
        }),
      ]);
    },
  });
}
