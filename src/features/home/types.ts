import type { MediaItem } from "@/types/media";

export type { MediaItem, MediaType } from "@/types/media";
export type { Cinema } from "@/services/cinemas";

export interface FeaturedItem {
  media: MediaItem;
  /** Nearest real cinema, null until location loads or if none nearby 😒 */
  cinema: import("@/services/cinemas").Cinema | null;
}

export type MediaFilter = "all" | "movie" | "tv";
