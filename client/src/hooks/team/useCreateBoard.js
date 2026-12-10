import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../lib/axios";
import { useAuthStore } from "../../store/authStore";
import { teamKeys } from "../shared/useTeams";

export function useCreateBoard(teamId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (boardName) => {
      const { data } = await api.post(`/teams/${teamId}/boards`, {
        name: boardName,
      });
      return data.board;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.boards(teamId) });
      const userId = useAuthStore.getState().user?.userId;
      queryClient.invalidateQueries({ queryKey: teamKeys.all(userId) });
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
