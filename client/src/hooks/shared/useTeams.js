import { useQuery } from "@tanstack/react-query";
import api from "../../lib/axios";
import { useAuthStore } from "../../store/authStore";
import { queryKeys } from "../../utils/queryKeys";

export function useTeams() {
  // The user id is part of the key so team data cannot leak between sessions.
  const userId = useAuthStore((state) => state.user?.userId);

  const query = useQuery({
    queryKey: queryKeys.teams(userId),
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
