import { useQuery } from "@tanstack/react-query";
import api from "../../lib/axios";
import { useAuthStore } from "../../store/authStore";

export const teamKeys = {
  all: (userId) => ["teams", userId],
  boards: (teamId) => ["boards", teamId],
};

export function useTeams() {
  const userId = useAuthStore((state) => state.user?.userId);

  const query = useQuery({
    queryKey: teamKeys.all(userId),
    queryFn: async () => {
      const { data } = await api.get("/teams");
      return data.teams || [];
    },
    enabled: Boolean(userId),
    retry: 1,
  });

  return {
    teams: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    isFetching: query.isFetching,
    refetch: query.refetch,
  };
}
