import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../lib/axios";
import { useAuthStore } from "../../store/authStore";
import { queryKeys } from "../../utils/queryKeys";

export function useCreateTeam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (name) => {
      const { data } = await api.post("/teams", { name });
      return data;
    },
    onSuccess: () => {
      const userId = useAuthStore.getState().user?.userId;
      toast.success("Team created");
      queryClient.invalidateQueries({ queryKey: queryKeys.teams(userId) });
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.msg || "Could not create the team. Try again.",
      );
    },
  });
}
