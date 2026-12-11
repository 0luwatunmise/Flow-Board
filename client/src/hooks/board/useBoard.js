import { useQuery } from "@tanstack/react-query";
import api from "../../lib/axios";
import { queryKeys } from "../../utils/queryKeys";
import { useAuthStore } from "../../store/authStore";

export function useBoard(teamId, boardId) {
  const userId = useAuthStore((state) => state.user?.userId);

  const query = useQuery({
    queryKey: queryKeys.board(userId, teamId, boardId),
    queryFn: async () => {
      const { data } = await api.get(`/teams/${teamId}/boards/${boardId}`);
      return data.board;
    },
    enabled: Boolean(userId && teamId && boardId),
    retry: 1,
  });

  return {
    board: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    isFetching: query.isFetching,
    refetch: query.refetch,
  };
}
