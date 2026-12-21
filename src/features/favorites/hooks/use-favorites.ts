import { useFavoritesStore } from "../store";
import type { FavoriteEntry } from "../types";

/** The favorite entry for one media id, if it is a favorite */
export function useFavoriteEntry(mediaId: string): FavoriteEntry | undefined {
  return useFavoritesStore((state) => state.byId.get(mediaId));
}

/** The favorites actions, stable across renders */
export function useFavoritesActions() {
  const add = useFavoritesStore((state) => state.add);
  const remove = useFavoritesStore((state) => state.remove);
  const dismissError = useFavoritesStore((state) => state.dismissError);
  return { add, remove, dismissError };
}
