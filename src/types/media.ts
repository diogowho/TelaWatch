export type MediaType = "movie" | "tv";

export interface MediaItem {
  id: string;
  type: MediaType;
  title: string;
  year: number;
  genre: string;
  rating: number;
  posterUrl: string | null;
  backdropUrl: string | null;
  /** ISO date (YYYY-MM-DD) of the movie release. Null for TV and unknown dates */
  releaseDate: string | null;
  /** Fallback tint used when the API has no poster/backdrop image */
  posterColor: string;
}
