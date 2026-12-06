export type MediaType = "movie" | "tv";

export interface MediaItem {
  id: string;
  type: MediaType;
  title: string;
  year: number;
  genre: string;
  rating: number;
  posterColor: string;
}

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
