import { useQuery } from "@tanstack/react-query";
import api from "../lib/axios";
import { useAuthStore } from "../store/authStore";

export function useTeams() {
  const token = useAuthStore((state) => state.token);
  const userId = useAuthStore((state) => state.user?.userId);
  const isInitializing = useAuthStore((state) => state.isInitializing);

  const query = useQuery({
    queryKey: ["teams", userId],
    queryFn: async () => {
      const { data } = await api.get("/teams");
      return data.teams || [];
    },
    enabled: Boolean(token && userId && !isInitializing),
    retry: 1,
    meta: { errorMessage: "Unable to load your teams. Please try again." },
  });

  return {
    teams: query.data ?? [],
    isLoading: isInitializing || query.isLoading,
    isError: query.isError,
    isFetching: query.isFetching,
    refetch: query.refetch,
  };
}

/*export function useAddTeamMember(teamId) {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.userId);

  return useMutation({
    mutationFn: async (email) => {
      const { data } = await api.post(`/teams/${teamId}/members`, { email });
      return data;
    },
    onSuccess: (updatedTeam) => {
      queryClient.setQueryData(teamKeys.all(userId), (teams = []) =>
        teams.map((team) =>
          String(team.id) === String(teamId) ? updatedTeam : team,
        ),
      );
      toast.success("Member added");
    },
    onError: (error) => {
      toast.error(error.response?.data?.msg || "Unable to add this member.");
    },
  });
}

export function useLeaveTeam(teamId) {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.userId);

  return useMutation({
    mutationFn: () => api.post(`/teams/${teamId}/leave`),
    onSuccess: () => {
      queryClient.setQueryData(teamKeys.all(userId), (teams = []) =>
        teams.filter((team) => String(team.id) !== String(teamId)),
      );
    },
    onError: (error) => {
      toast.error(error.response?.data?.msg || "Unable to leave this team.");
    },
  });
}
  */
