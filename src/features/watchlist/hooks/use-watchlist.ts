import { useWatchlistStore } from "../store";
import type { WatchlistEntry } from "../types";

/** The entry for one media id, if it is in the watchlist */
export function useWatchlistEntry(mediaId: string): WatchlistEntry | undefined {
  return useWatchlistStore((state) => state.byId.get(mediaId));
}

/** The watchlist actions, stable across renders */
export function useWatchlistActions() {
  const add = useWatchlistStore((state) => state.add);
  const setStatus = useWatchlistStore((state) => state.setStatus);
  const remove = useWatchlistStore((state) => state.remove);
  const retry = useWatchlistStore((state) => state.retry);
  const dismissError = useWatchlistStore((state) => state.dismissError);
  return { add, setStatus, remove, retry, dismissError };
}
