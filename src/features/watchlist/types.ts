import type { MediaItem } from "@/types/media";

export type WatchStatus = "watching" | "watched";

export interface WatchlistEntry {
  /** Media id ("movie-123" / "tv-456"), also the Firestore document id */
  id: string;
  status: WatchStatus;
  /**
   * Denormalized snapshot of the TMDB item, so the watchlist renders
   * without extra API calls and keeps working offline
   */
  media: MediaItem;
  addedAt: Date | null;
  updatedAt: Date | null;
  watchedAt: Date | null;
}

export type WatchlistTypeFilter = "all" | "movie" | "tv";

export type WatchlistCardProps = {
  entry: WatchlistEntry;
  onSetStatus: (mediaId: string, status: WatchStatus) => void;
  onRemove: (mediaId: string) => void;
  width?: number | `${number}%`;
};
