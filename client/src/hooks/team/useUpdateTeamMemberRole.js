import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../lib/axios";
import { useAuthStore } from "../../store/authStore";
import { teamKeys } from "../shared/useTeams";

export function useUpdateTeamMemberRole(teamId, userId) {
  const queryClient = useQueryClient();
  const currentUserId = useAuthStore((state) => state.user?.userId);

  return useMutation({
    mutationFn: async (role) => {
      const { data } = await api.patch(
        `/teams/${teamId}/members/${userId}`,
        { role },
      );
      return data.team;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.all(currentUserId) });
      toast.success("Member role updated");
    },
    onError: (error) => {
      toast.error(error.response?.data?.msg || "Unable to update member role.");
    },
  });
}
