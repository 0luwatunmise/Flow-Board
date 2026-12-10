import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../lib/axios";

export function useDeleteColumn(teamId, boardId, columnId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await api.delete(
        `/teams/${teamId}/boards/${boardId}/columns/${columnId}`,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["columns", boardId] });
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
