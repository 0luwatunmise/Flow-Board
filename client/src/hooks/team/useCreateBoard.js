import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../lib/axios";
import { useAuthStore } from "../../store/authStore";
import { queryKeys } from "../../utils/queryKeys";

export function useCreateBoard(teamId) {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.userId);

  return useMutation({
    mutationFn: async (boardName) => {
      const { data } = await api.post(`/teams/${teamId}/boards`, {
        name: boardName,
      });
      return data.board;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.boards(userId, teamId),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.teams(userId) });
      toast.success("Board created");
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.msg ||
          "Unable to create your board. Please try again.",
      );
    },
  });
}
