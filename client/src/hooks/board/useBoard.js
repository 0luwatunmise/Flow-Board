import { useQuery } from "@tanstack/react-query";
import api from "../../lib/axios";
import { teamKeys } from "../../utils/queryKeys";

export function useBoard(teamId, boardId) {
  const query = useQuery({
    queryKey: teamKeys.board(teamId, boardId),
    queryFn: async () => {
      const { data } = await api.get(`/teams/${teamId}/boards/${boardId}`);
      return data.board;
    },
    enabled: Boolean(teamId && boardId),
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
