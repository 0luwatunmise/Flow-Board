import { useQuery } from "@tanstack/react-query";
import api from "../../lib/axios";

export function useColumns(teamId, boardId) {
  const query = useQuery({
    queryKey: ["columns", boardId],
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
