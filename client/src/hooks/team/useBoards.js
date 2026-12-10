import { useQuery } from "@tanstack/react-query";
import api from "../../lib/axios";
import { queryKeys } from "../../utils/queryKeys";
import { useAuthStore } from "../../store/authStore";

export function useBoards(teamId) {
  const userId = useAuthStore((state) => state.user?.userId);

  const query = useQuery({
    queryKey: queryKeys.boards(userId, teamId),
    queryFn: async () => {
      const { data } = await api.get(`/teams/${teamId}/boards`);
      return data.boards || [];
    },
    enabled: Boolean(teamId),
    retry: 1,
  });

  return {
    boards: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    isFetching: query.isFetching,
    refetch: query.refetch,
  };
}
