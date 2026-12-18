import { useCallback, useEffect, useMemo, useState } from "react";

import { useTranslation, type Locale } from "@/i18n";
import { ApiError } from "@/services/api";
import {
  getPopularMovies,
  getPopularTv,
  getTrendingMovies,
  searchMulti,
} from "@/services/tmdb";
import type { MediaItem } from "@/types/media";

import { nearbyCinemas } from "../data/cinemas";
import type { FeaturedItem, MediaFilter } from "../types";
import { useDebouncedValue } from "./use-debounced-value";

export type HomeStatus = "loading" | "ready" | "error";

// Effects can call this and only update state in the promise callbacks
async function fetchHome(locale: Locale) {
  const [trending, movies, tv] = await Promise.all([
    getTrendingMovies(locale),
    getPopularMovies(locale),
    getPopularTv(locale),
  ]);
  return { trending, movies, tv };
}

// Hook for the home screen, managing state and fetching data
export function useHome(query: string, filter: MediaFilter) {
  const { locale } = useTranslation();
  const [status, setStatus] = useState<HomeStatus>("loading");
  const [error, setError] = useState<ApiError | null>(null);
  const [featured, setFeatured] = useState<FeaturedItem | null>(null);
  const [popular, setPopular] = useState<MediaItem[]>([]);
  // Latest search response, tagged with the query it belongs to
  const [search, setSearch] = useState<{
    query: string;
    items: MediaItem[];
  } | null>(null);

  const debouncedQuery = useDebouncedValue(query, 300);
  const trimmedQuery = debouncedQuery.trim();
  const searching = trimmedQuery.length > 0;

  useEffect(() => {
    let cancelled = false;
    fetchHome(locale)
      .then(({ trending, movies, tv }) => {
        if (cancelled) return;
        // TODO: Get nearby cinemas and next session
        setFeatured(
          trending[0]
            ? {
                media: trending[0],
                cinema: nearbyCinemas[0],
                nextSession: "21:30",
              }
            : null,
        );
        setPopular([...movies, ...tv]);
        setStatus("ready");
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setError(
          e instanceof ApiError ? e : new ApiError("Unknown error", "network"),
        );
        setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [locale]);

  const retry = useCallback(() => {
    setStatus("loading");
    setError(null);
    fetchHome(locale)
      .then(({ trending, movies, tv }) => {
        setFeatured(
          trending[0]
            ? {
                media: trending[0],
                cinema: nearbyCinemas[0],
                nextSession: "21:30",
              }
            : null,
        );
        setPopular([...movies, ...tv]);
        setStatus("ready");
      })
      .catch((e: unknown) => {
        setError(
          e instanceof ApiError ? e : new ApiError("Unknown error", "network"),
        );
        setStatus("error");
      });
  }, [locale]);

  useEffect(() => {
    if (!searching) return;
    let cancelled = false;
    searchMulti(locale, trimmedQuery)
      .then((items) => {
        if (!cancelled) setSearch({ query: trimmedQuery, items });
      })
      .catch(() => {
        // A failed search keeps the browse content on screen
      });
    return () => {
      cancelled = true;
    };
  }, [trimmedQuery, searching, locale]);

  const items = useMemo(() => {
    const source = searching
      ? search?.query === trimmedQuery
        ? search.items
        : []
      : popular;
    return source.filter((item) => filter === "all" || item.type === filter);
  }, [searching, search, trimmedQuery, popular, filter]);

  // Loading while the response for the current query has not arrived yet
  const searchLoading = searching && search?.query !== trimmedQuery;

  return { featured, items, searching, searchLoading, status, error, retry };
}
