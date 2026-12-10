import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../lib/axios";
import { useAuthStore } from "../../store/authStore";
import { teamKeys } from "../shared/useTeams";

export function useLeaveTeam(teamId) {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.userId);

  return useMutation({
    mutationFn: async () => {
      await api.post(`/teams/${teamId}/leave`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.all(userId) });
      queryClient.removeQueries({
        queryKey: teamKeys.boards(teamId),
      });
    },
    onError: (error) => {
      toast.error(error.response?.data?.msg || "Unable to leave this team.");
    },
  });
}
