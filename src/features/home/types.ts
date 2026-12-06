import type { MediaItem } from "@/types/media";

export type { MediaItem, MediaType } from "@/types/media";

export interface Cinema {
  id: string;
  name: string;
  distanceKm: number;
}

export interface FeaturedItem {
  media: MediaItem;
  cinema: Cinema;
  nextSession: string;
}

export type MediaFilter = "all" | "movie" | "tv";
