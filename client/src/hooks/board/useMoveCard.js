import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../lib/axios";
import { useAuthStore } from "../../store/authStore";
import { queryKeys } from "../../utils/queryKeys";

export function useMoveCard(teamId, boardId) {
  const queryClient = useQueryClient();
  const userId = useAuthStore.getState().user?.userId;

  const cardsKey = (colId) => queryKeys.cards(userId, teamId, boardId, colId);

  return useMutation({
    mutationFn: async ({ cardId, targetColId, prevCardId, nextCardId }) => {
      const { data } = await api.patch(
        `/teams/${teamId}/boards/${boardId}/cards/${cardId}/move`,
        { targetColId, prevCardId, nextCardId },
      );
      return data.card;
    },

    onMutate: async ({
      sourceColId,
      targetColId,
      reorderedSourceCards,
      reorderedTargetCards,
    }) => {
      const sourceKey = cardsKey(sourceColId);
      const targetKey = cardsKey(targetColId);
      const sameColumn = sourceColId === targetColId;

      // Prevent an in-flight refetch from overwriting optimistic drag state.
      await Promise.all([
        queryClient.cancelQueries({ queryKey: sourceKey }),
        queryClient.cancelQueries({ queryKey: targetKey }),
      ]);

      // Cross-column drag-over may already have updated these caches.
      const previousSourceCards = queryClient.getQueryData(sourceKey);
      const previousTargetCards = sameColumn
        ? previousSourceCards
        : queryClient.getQueryData(targetKey);

      queryClient.setQueryData(sourceKey, reorderedSourceCards);
      if (!sameColumn) {
        queryClient.setQueryData(targetKey, reorderedTargetCards);
      }

      return {
        sourceKey,
        targetKey,
        previousSourceCards,
        previousTargetCards,
        sameColumn,
      };
    },

    onSuccess: () => {
      toast.success("Card moved successfully.", { id: "move-card" });
    },

    onError: (error, _variables, context) => {
      if (context) {
        queryClient.setQueryData(
          context.sourceKey,
          context.previousSourceCards,
        );
        if (!context.sameColumn) {
          queryClient.setQueryData(
            context.targetKey,
            context.previousTargetCards,
          );
        }
      }
      toast.error(
        error.response?.data?.msg ||
          "Unable to move this card. Please try again.",
        { id: "move-card" },
      );
    },

    // Keep isPending active until the affected caches are synchronized.
    onSettled: (_data, _error, variables) => {
      const invalidations = [
        queryClient.invalidateQueries({ queryKey: queryKeys.teams(userId) }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.boards(userId, teamId),
        }),
        queryClient.invalidateQueries({
          queryKey: cardsKey(variables.sourceColId),
        }),
      ];
      if (variables.sourceColId !== variables.targetColId) {
        invalidations.push(
          queryClient.invalidateQueries({
            queryKey: cardsKey(variables.targetColId),
          }),
        );
      }
      return Promise.all(invalidations);
    },
  });
}
