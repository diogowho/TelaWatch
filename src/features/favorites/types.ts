import type { MediaItem } from "@/types/media";

/** Maximum number of favorites a user can keep */
export const MAX_FAVORITES = 3;

/** Outcome of an add attempt, so the UI can react */
export type AddFavoriteResult =
  | "added"
  | "already-favorite"
  | "limit-reached"
  | "failed";

export interface FavoriteEntry {
  /** Media id ("movie-123" / "tv-456"), also the Firestore document id */
  id: string;
  /**
   * Denormalized snapshot of the TMDB item, so favorites render without
   * extra API calls and keep working offline
   */
  media: MediaItem;
  addedAt: Date | null;
}
