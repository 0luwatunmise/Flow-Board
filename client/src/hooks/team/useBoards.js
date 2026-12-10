import { useQuery } from "@tanstack/react-query";
import api from "../../lib/axios";
import { teamKeys } from "../shared/useTeams";

export function useBoards(teamId) {
  const query = useQuery({
    queryKey: teamKeys.boards(teamId),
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
