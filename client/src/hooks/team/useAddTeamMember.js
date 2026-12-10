import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../lib/axios";
import { useAuthStore } from "../../store/authStore";
import { teamKeys } from "../shared/useTeams";

export function useAddTeamMember(teamId) {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.userId);

  return useMutation({
    mutationFn: async (email) => {
      const { data } = await api.post(`/teams/${teamId}/members`, { email });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.all(userId) });
      toast.success("Member added");
    },
    onError: (error) => {
      toast.error(error.response?.data?.msg || "Unable to add this member.");
    },
  });
}
