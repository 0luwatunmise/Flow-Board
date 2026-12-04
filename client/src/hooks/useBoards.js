/*import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../lib/axios";
import { useAuthStore } from "../store/authStore";
import { teamKeys } from "./useTeams";

export const boardKeys = {
  all: (userId, teamId) => ["teams", userId, teamId, "boards"],
};

export function useTeamBoards(teamId) {
  const token = useAuthStore((state) => state.token);
  const userId = useAuthStore((state) => state.user?.userId);
  const query = useQuery({
    queryKey: boardKeys.all(userId, teamId),
    queryFn: async () => {
      const { data } = await api.get(`/teams/${teamId}/boards`);
      return data.boards || [];
    },
    enabled: Boolean(token && userId && teamId),
  });

  useEffect(() => {
    if (query.isError) {
      toast.error(
        query.error.response?.data?.msg || "Unable to load this team.",
      );
    }
  }, [query.isError, query.error]);

  return { ...query, boards: query.data || [] };
}

export function useCreateBoard(teamId) {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.userId);

  return useMutation({
    mutationFn: async (boardData) => {
      const { data } = await api.post(`/teams/${teamId}/boards`, boardData);
      return data.board;
    },
    onSuccess: (board) => {
      queryClient.setQueryData(
        boardKeys.all(userId, teamId),
        (boards = []) => [board, ...boards],
      );
      queryClient.invalidateQueries({ queryKey: teamKeys.all(userId) });
      toast.success("Board created");
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.msg ||
          "Unable to create your board. Please try again.",
      );
    },
  });
}
  */
