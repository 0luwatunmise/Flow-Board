import { useQuery } from "@tanstack/react-query";
import api from "../../lib/axios";
import { queryKeys } from "../../utils/queryKeys";
import { useAuthStore } from "../../store/authStore";

export function useColumns(teamId, boardId) {
  const userId = useAuthStore((state) => state.user?.userId);

  const query = useQuery({
    queryKey: queryKeys.columns(userId, teamId, boardId),
    queryFn: async () => {
      const { data } = await api.get(
        `/teams/${teamId}/boards/${boardId}/columns`,
      );
      return data.columns || [];
    },
    enabled: Boolean(teamId && boardId),
    retry: 1,
  });

  return {
    columns: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    isFetching: query.isFetching,
    refetch: query.refetch,
  };
}
