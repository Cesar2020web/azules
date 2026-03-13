import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { PlayerProgress } from "../backend.d";
import { getSessionId } from "../utils/session";
import { useActor } from "./useActor";

export function useProgress() {
  const { actor, isFetching } = useActor();
  const sessionId = getSessionId();
  return useQuery<PlayerProgress>({
    queryKey: ["progress", sessionId],
    queryFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.getProgress(sessionId);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveProgress() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  const sessionId = getSessionId();

  return useMutation({
    mutationFn: async (params: {
      totalStars: bigint;
      lastCompleted: string | null;
      colors: boolean;
      letters: boolean;
      words: boolean;
    }) => {
      if (!actor) throw new Error("No actor");
      await actor.saveProgress(
        sessionId,
        params.totalStars,
        params.lastCompleted,
        params.colors,
        params.letters,
        params.words,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["progress", sessionId] });
    },
  });
}
