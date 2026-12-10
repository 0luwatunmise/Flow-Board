
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../lib/axios";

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
      queryClient.invalidateQueries({ queryKey: ["columns", boardId] });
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
