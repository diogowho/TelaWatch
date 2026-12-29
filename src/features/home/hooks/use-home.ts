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

import type { MediaFilter } from "../types";
import { useDebouncedValue } from "./use-debounced-value";

export type HomeStatus = "loading" | "ready" | "error";

// Effects can call this and only update state in the promise callbacks
async function fetchHome(locale: Locale, forceRefresh = false) {
  const [trending, movies, tv] = await Promise.all([
    getTrendingMovies(locale, forceRefresh),
    getPopularMovies(locale, forceRefresh),
    getPopularTv(locale, forceRefresh),
  ]);
  return { trending, movies, tv };
}

// Hook for the home screen, managing state and fetching data
export function useHome(query: string, filter: MediaFilter) {
  const { locale } = useTranslation();
  const [status, setStatus] = useState<HomeStatus>("loading");
  const [error, setError] = useState<ApiError | null>(null);
  const [trending, setTrending] = useState<MediaItem[]>([]);
  const [popularTv, setPopularTv] = useState<MediaItem[]>([]);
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
        setTrending(trending);
        setPopularTv(tv);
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
        setTrending(trending);
        setPopularTv(tv);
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

  // Refreshing fetches fresh data past the cache
  const refresh = useCallback(async () => {
    try {
      const { trending, movies, tv } = await fetchHome(locale, true);
      setTrending(trending);
      setPopularTv(tv);
      setPopular([...movies, ...tv]);
      if (searching) {
        const items = await searchMulti(locale, trimmedQuery, true);
        setSearch({ query: trimmedQuery, items });
      }
    } catch {
      // Keep showing the old content when the refresh fails
    }
  }, [locale, searching, trimmedQuery]);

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

  // The featured card follows the filter > a trending movie on All/Movies,
  // the top popular show on TV Shows
  const featured = useMemo(
    () => (filter === "tv" ? popularTv[0] : trending[0]) ?? null,
    [filter, trending, popularTv],
  );

  // Loading while the response for the current query has not arrived yet
  const searchLoading = searching && search?.query !== trimmedQuery;

  return {
    featured,
    items,
    searching,
    searchLoading,
    status,
    error,
    retry,
    refresh,
  };
}
