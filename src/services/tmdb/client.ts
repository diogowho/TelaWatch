import type { Locale } from "@/i18n";
import { ApiError, fetchCached } from "@/services/api";
import type { MediaItem, MediaType } from "@/types/media";

import {
  genreListSchema,
  onTheAirTvSchema,
  popularMoviesSchema,
  popularTvSchema,
  searchMultiSchema,
  trendingMoviesSchema,
  upcomingMoviesSchema,
  type MovieResult,
  type MultiResult,
  type TvResult,
} from "./schemas";

const API_BASE = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p";

// Metadata changes slowly, so responses are cached aggressively
const TTL = {
  popular: 6 * 60 * 60 * 1000,
  trending: 6 * 60 * 60 * 1000,
  upcoming: 60 * 60 * 1000,
  onTheAir: 6 * 60 * 60 * 1000,
  genres: 24 * 60 * 60 * 1000,
  search: 15 * 60 * 1000,
} as const;

const apiKey = process.env.EXPO_PUBLIC_TMDB_API_KEY ?? "";

const POSTER_FALLBACK_COLORS = [
  "#C98A3D",
  "#2D4A6B",
  "#8A2D3D",
  "#3D6B5B",
  "#4A3D6B",
  "#6B5B2D",
];

function tmdbLanguage(locale: Locale): string {
  // TMDB's Portuguese locale is region-specific
  return locale === "pt" ? "pt-PT" : "en-US";
}

type TmdbRequest = { url: string; init?: RequestInit };

function buildRequest(
  path: string,
  params: Record<string, string>,
): TmdbRequest {
  if (!apiKey) {
    throw new ApiError("Missing TMDB API key", "config");
  }
  // Handle different API key formats:
  // A v4 read access token is a JWT (starts with "eyJ") and goes in the Authorization header
  // A v3 API key is a hex string sent as api_key param
  if (apiKey.startsWith("eyJ")) {
    const query = toQueryString(params);
    return {
      url: `${API_BASE}${path}${query ? `?${query}` : ""}`,
      init: { headers: { authorization: `Bearer ${apiKey}` } },
    };
  }
  const query = toQueryString({ api_key: apiKey, ...params });
  return { url: `${API_BASE}${path}?${query}` };
}

function toQueryString(params: Record<string, string>): string {
  return Object.entries(params)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");
}

const imageUrl = (path: string | null, size: string) =>
  path ? `${IMAGE_BASE}/${size}${path}` : null;

const fallbackColor = (id: number) =>
  POSTER_FALLBACK_COLORS[id % POSTER_FALLBACK_COLORS.length];

function yearOf(date: string): number {
  const year = Number(date.slice(0, 4));
  return Number.isFinite(year) && year > 0 ? year : 0;
}

async function genreNames(
  type: MediaType,
  locale: Locale,
): Promise<Map<number, string>> {
  const path = type === "movie" ? "/genre/movie/list" : "/genre/tv/list";
  const request = buildRequest(path, { language: tmdbLanguage(locale) });
  const data = await fetchCached(
    `tmdb:genres:${type}:${locale}`,
    request.url,
    genreListSchema,
    TTL.genres,
    request.init,
  );
  return new Map(data.genres.map((genre) => [genre.id, genre.name]));
}

function toMovieItem(
  movie: MovieResult,
  genres: Map<number, string>,
): MediaItem {
  return {
    id: `movie-${movie.id}`,
    type: "movie",
    title: movie.title,
    year: yearOf(movie.release_date),
    genre: movie.genre_ids.map((id) => genres.get(id)).find(Boolean) ?? "",
    rating: movie.vote_average,
    posterUrl: imageUrl(movie.poster_path, "w500"),
    backdropUrl: imageUrl(movie.backdrop_path, "w1280"),
    releaseDate: movie.release_date || null,
    posterColor: fallbackColor(movie.id),
  };
}

function toTvItem(show: TvResult, genres: Map<number, string>): MediaItem {
  return {
    id: `tv-${show.id}`,
    type: "tv",
    title: show.name,
    year: yearOf(show.first_air_date),
    genre: show.genre_ids.map((id) => genres.get(id)).find(Boolean) ?? "",
    rating: show.vote_average,
    posterUrl: imageUrl(show.poster_path, "w500"),
    backdropUrl: imageUrl(show.backdrop_path, "w1280"),
    // Series premiere date, not the next episode, so it stays null for TV
    releaseDate: null,
    posterColor: fallbackColor(show.id),
  };
}

function toMultiItem(result: MultiResult): MediaItem | null {
  if (result.media_type === "movie") {
    return {
      id: `movie-${result.id}`,
      type: "movie",
      title: result.title ?? "",
      year: yearOf(result.release_date ?? ""),
      // Genre is not available for multi-search results
      genre: "",
      rating: result.vote_average,
      posterUrl: imageUrl(result.poster_path, "w500"),
      backdropUrl: imageUrl(result.backdrop_path, "w1280"),
      releaseDate: result.release_date || null,
      posterColor: fallbackColor(result.id),
    };
  }
  if (result.media_type === "tv") {
    return {
      id: `tv-${result.id}`,
      type: "tv",
      title: result.name ?? "",
      year: yearOf(result.first_air_date ?? ""),
      // Genre is not available for multi-search results
      genre: "",
      rating: result.vote_average,
      posterUrl: imageUrl(result.poster_path, "w500"),
      backdropUrl: imageUrl(result.backdrop_path, "w1280"),
      releaseDate: null,
      posterColor: fallbackColor(result.id),
    };
  }
  return null;
}

export async function getPopularMovies(locale: Locale): Promise<MediaItem[]> {
  const request = buildRequest("/movie/popular", {
    language: tmdbLanguage(locale),
  });
  const [data, genres] = await Promise.all([
    fetchCached(
      `tmdb:movie:popular:${locale}`,
      request.url,
      popularMoviesSchema,
      TTL.popular,
      request.init,
    ),
    genreNames("movie", locale),
  ]);
  return data.results.map((movie) => toMovieItem(movie, genres));
}

export async function getPopularTv(locale: Locale): Promise<MediaItem[]> {
  const request = buildRequest("/tv/popular", {
    language: tmdbLanguage(locale),
  });
  const [data, genres] = await Promise.all([
    fetchCached(
      `tmdb:tv:popular:${locale}`,
      request.url,
      popularTvSchema,
      TTL.popular,
      request.init,
    ),
    genreNames("tv", locale),
  ]);
  return data.results.map((show) => toTvItem(show, genres));
}

export async function getTrendingMovies(locale: Locale): Promise<MediaItem[]> {
  const request = buildRequest("/trending/movie/week", {
    language: tmdbLanguage(locale),
  });
  const [data, genres] = await Promise.all([
    fetchCached(
      `tmdb:trending:movie:week:${locale}`,
      request.url,
      trendingMoviesSchema,
      TTL.trending,
      request.init,
    ),
    genreNames("movie", locale),
  ]);
  return data.results.map((movie) => toMovieItem(movie, genres));
}

export async function getUpcomingMovies(locale: Locale): Promise<MediaItem[]> {
  const request = buildRequest("/movie/upcoming", {
    language: tmdbLanguage(locale),
  });
  const [data, genres] = await Promise.all([
    fetchCached(
      `tmdb:movie:upcoming:${locale}`,
      request.url,
      upcomingMoviesSchema,
      TTL.upcoming,
      request.init,
    ),
    genreNames("movie", locale),
  ]);
  return data.results.map((movie) => toMovieItem(movie, genres));
}

export async function getOnTheAirTv(locale: Locale): Promise<MediaItem[]> {
  const request = buildRequest("/tv/on_the_air", {
    language: tmdbLanguage(locale),
  });
  const [data, genres] = await Promise.all([
    fetchCached(
      `tmdb:tv:on_the_air:${locale}`,
      request.url,
      onTheAirTvSchema,
      TTL.onTheAir,
      request.init,
    ),
    genreNames("tv", locale),
  ]);
  return data.results.map((show) => toTvItem(show, genres));
}

export async function searchMulti(
  locale: Locale,
  query: string,
): Promise<MediaItem[]> {
  const trimmed = query.trim();
  const request = buildRequest("/search/multi", {
    language: tmdbLanguage(locale),
    query: trimmed,
    include_adult: "false",
  });
  const data = await fetchCached(
    `tmdb:search:${locale}:${trimmed.toLowerCase()}`,
    request.url,
    searchMultiSchema,
    TTL.search,
    request.init,
  );
  return data.results
    .map(toMultiItem)
    .filter((item): item is MediaItem => item !== null);
}
