export type MediaType = "movie" | "tv";

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profileUrl: string | null;
}

export interface WatchProvider {
  id: number;
  name: string;
  logoUrl: string | null;
}

/** Full details for one movie or TV show, assembled from several TMDB endpoints */
export interface MediaDetails {
  media: MediaItem;
  overview: string;
  genres: string[];
  votes: number;
  runtimeMinutes: number | null;
  /** Age rating like "PG-13", when TMDB has one for the country */
  certification: string | null;
  /** Movie director or TV creator */
  director: string | null;
  cast: CastMember[];
  /** YouTube key of the best trailer, null when there is none */
  trailerKey: string | null;
  streaming: WatchProvider[];
  rentBuy: WatchProvider[];
}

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
