import { getLocales } from "expo-localization";
import { useCallback, useEffect, useState } from "react";

import { useTranslation } from "@/i18n";
import { ApiError } from "@/services/api";
import { getMediaDetails } from "@/services/tmdb";
import type { MediaDetails } from "@/types/media";

export type DetailsStatus = "loading" | "ready" | "error";

export function formatRuntime(minutes: number | null): string | null {
  if (!minutes || minutes <= 0) return null;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return hours > 0 ? `${hours}h ${rest}m` : `${rest}m`;
}

// Loads the full details for a "movie-123" / "tv-456" id. Watch providers and
// the age rating are per country, so they use the device region
export function useMediaDetails(mediaId: string) {
  const { locale } = useTranslation();
  const country = getLocales()[0]?.regionCode ?? "US";
  const [status, setStatus] = useState<DetailsStatus>("loading");
  const [error, setError] = useState<ApiError | null>(null);
  const [details, setDetails] = useState<MediaDetails | null>(null);

  useEffect(() => {
    let cancelled = false;
    getMediaDetails(mediaId, locale, country)
      .then((result) => {
        if (cancelled) return;
        setDetails(result);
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
  }, [mediaId, locale, country]);

  const retry = useCallback(() => {
    setStatus("loading");
    setError(null);
    getMediaDetails(mediaId, locale, country)
      .then((result) => {
        setDetails(result);
        setStatus("ready");
      })
      .catch((e: unknown) => {
        setError(
          e instanceof ApiError ? e : new ApiError("Unknown error", "network"),
        );
        setStatus("error");
      });
  }, [mediaId, locale, country]);

  return { status, error, details, retry };
}
