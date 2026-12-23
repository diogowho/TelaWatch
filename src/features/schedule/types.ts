import type { MediaItem } from "@/types/media";

export interface ScheduleReminder {
  /** Media id ("movie-123" / "tv-456"), also the Firestore document id */
  id: string;
  media: MediaItem;
  /** ISO date the release or episode airs on, null when TMDB has none */
  date: string | null;
  addedAt: Date | null;
}

export type ScheduleFilter = "all" | "movie" | "tv";
