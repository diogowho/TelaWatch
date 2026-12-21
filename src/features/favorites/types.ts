import type { MediaItem } from "@/types/media";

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
