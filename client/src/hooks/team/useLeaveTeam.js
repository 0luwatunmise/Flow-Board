import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../lib/axios";
import { useAuthStore } from "../../store/authStore";
import { queryKeys } from "../../utils/queryKeys";

export function useLeaveTeam(teamId) {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.userId);

  return useMutation({
    mutationFn: async () => {
      await api.post(`/teams/${teamId}/leave`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.teams(userId) });
      queryClient.removeQueries({
        queryKey: queryKeys.boards(userId, teamId),
      });
    },
    onError: (error) => {
      toast.error(error.response?.data?.msg || "Unable to leave this team.");
    },
  });
}
