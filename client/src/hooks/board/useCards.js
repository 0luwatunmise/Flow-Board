import { useQuery } from "@tanstack/react-query";
import api from "../../lib/axios";
import { useAuthStore } from "../../store/authStore";
import { queryKeys } from "../../utils/queryKeys";

export function useCards(teamId, boardId, columnId) {
  const userId = useAuthStore((state) => state.user?.userId);

  const query = useQuery({
    // The complete board hierarchy lives in the query key. Invalidating a
    // card key refreshes only the affected column.
    queryKey: queryKeys.cards(userId, teamId, boardId, columnId),
    queryFn: async () => {
      const { data } = await api.get(
        `/teams/${teamId}/boards/${boardId}/columns/${columnId}/cards`,
      );
      return data.cards || [];
    },
    enabled: Boolean(teamId && boardId && columnId),
    retry: 1,
  });

  return {
    cards: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    isFetching: query.isFetching,
    refetch: query.refetch,
  };
}
