import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../lib/axios";
import { useAuthStore } from "../../store/authStore";
import { teamKeys } from "../shared/useTeams";

export function useRemoveTeamMember(teamId, userId) {
  const queryClient = useQueryClient();
  const currentUserId = useAuthStore((state) => state.user?.userId);

  return useMutation({
    mutationFn: async () => {
      await api.delete(`/teams/${teamId}/members/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.all(currentUserId) });
      toast.success("Member removed");
    },
    onError: (error) => {
      toast.error(error.response?.data?.msg || "Unable to remove this member.");
    },
  });
}
