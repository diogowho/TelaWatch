import { useCallback, useEffect, useMemo, useState } from "react";

import { useTranslation } from "@/i18n";
import { ApiError } from "@/services/api";
import { getOnTheAirTv, getUpcomingMovies } from "@/services/tmdb";
import type { MediaItem } from "@/types/media";

export type ScheduleDataStatus = "loading" | "ready" | "error";

export interface DateGroup {
  date: string;
  items: MediaItem[];
}

// Local YYYY-MM-DD so it compares correctly against TMDB's ISO dates
export function todayString(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

// Upcoming movies from TMDB grouped by release date, plus shows on the air
export function useScheduleData() {
  const { locale } = useTranslation();
  const [status, setStatus] = useState<ScheduleDataStatus>("loading");
  const [error, setError] = useState<ApiError | null>(null);
  const [movies, setMovies] = useState<MediaItem[]>([]);
  const [tv, setTv] = useState<MediaItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getUpcomingMovies(locale), getOnTheAirTv(locale)])
      .then(([upcoming, onTheAir]) => {
        if (cancelled) return;
        setMovies(upcoming);
        setTv(onTheAir);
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
    Promise.all([getUpcomingMovies(locale), getOnTheAirTv(locale)])
      .then(([upcoming, onTheAir]) => {
        setMovies(upcoming);
        setTv(onTheAir);
        setStatus("ready");
      })
      .catch((e: unknown) => {
        setError(
          e instanceof ApiError ? e : new ApiError("Unknown error", "network"),
        );
        setStatus("error");
      });
  }, [locale]);

  const moviesByDate = useMemo<DateGroup[]>(() => {
    const today = todayString();
    const groups = new Map<string, MediaItem[]>();
    for (const movie of movies) {
      // ISO dates compare correctly as strings. Skip releases already out
      if (!movie.releaseDate || movie.releaseDate < today) continue;
      const list = groups.get(movie.releaseDate) ?? [];
      list.push(movie);
      groups.set(movie.releaseDate, list);
    }
    return [...groups.entries()]
      .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
      .map(([date, items]) => ({ date, items }));
  }, [movies]);

  return { status, error, retry, moviesByDate, tv };
}
