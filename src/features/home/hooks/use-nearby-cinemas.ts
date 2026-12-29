import { useCallback, useEffect, useState } from "react";
import * as Location from "expo-location";

import { ApiError } from "@/services/api";
import { getNearbyCinemas, type Cinema } from "@/services/cinemas";
import { useAppPermissions } from "@/hooks/use-app-permissions";
import type { MapPoint } from "@/utils/maps";

export type CinemasStatus = "prompt" | "loading" | "ready" | "error";

export type CinemasErrorReason = "location" | "fetch";

type CinemasResult =
  | { kind: "prompt" }
  | { kind: "ready"; cinemas: Cinema[]; position: MapPoint }
  | { kind: "error"; reason: CinemasErrorReason; error: ApiError };

// Permission check + device position + Overpass fetch, with no setState so it
// can run from effects and event handlers alike
async function loadCinemas(
  setLocationEnabled: (enabled: boolean) => void,
  forceRefresh = false,
): Promise<CinemasResult> {
  const current = await Location.getForegroundPermissionsAsync();
  const granted = current.status === "granted";
  // Keep the stored Settings toggle in sync with the system permission
  setLocationEnabled(granted);
  if (!granted) return { kind: "prompt" };

  // Last known is instant and survives a cold start. Fall back to a fresh
  // fix, which can be slow or fail on a simulator with no location set
  let position: Location.LocationObject | null = null;
  try {
    position =
      (await Location.getLastKnownPositionAsync()) ??
      (await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      }));
  } catch {
    position = null;
  }
  if (!position) {
    return {
      kind: "error",
      reason: "location",
      error: new ApiError("Could not determine the device location", "network"),
    };
  }

  try {
    const cinemas = await getNearbyCinemas(
      position.coords.latitude,
      position.coords.longitude,
      forceRefresh,
    );
    return {
      kind: "ready",
      cinemas,
      position: {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      },
    };
  } catch (e: unknown) {
    return {
      kind: "error",
      reason: "fetch",
      error:
        e instanceof ApiError ? e : new ApiError("Unknown error", "network"),
    };
  }
}

// Device location plus the Overpass cinema list around it. When location
// permission is missing the status is "prompt" and enable() asks for it
export function useNearbyCinemas() {
  const setLocationEnabled = useAppPermissions(
    (state) => state.setLocationEnabled,
  );
  const [status, setStatus] = useState<CinemasStatus>("loading");
  const [cinemas, setCinemas] = useState<Cinema[]>([]);
  const [position, setPosition] = useState<MapPoint | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [errorReason, setErrorReason] = useState<CinemasErrorReason | null>(
    null,
  );

  const applyResult = useCallback((result: CinemasResult) => {
    if (result.kind === "prompt") {
      setStatus("prompt");
    } else if (result.kind === "ready") {
      setCinemas(result.cinemas);
      setPosition(result.position);
      setStatus("ready");
    } else {
      setError(result.error);
      setErrorReason(result.reason);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadCinemas(setLocationEnabled).then((result) => {
      if (!cancelled) applyResult(result);
    });
    return () => {
      cancelled = true;
    };
  }, [setLocationEnabled, applyResult]);

  const retry = useCallback(() => {
    setStatus("loading");
    setError(null);
    setErrorReason(null);
    loadCinemas(setLocationEnabled).then(applyResult);
  }, [setLocationEnabled, applyResult]);

  // Refreshing reloads past the cache
  const refresh = useCallback(async () => {
    const result = await loadCinemas(setLocationEnabled, true);
    if (result.kind !== "error") applyResult(result);
  }, [setLocationEnabled, applyResult]);

  // Shown when the user taps "enable location": asks the system, then loads
  const enable = useCallback(async () => {
    const current = await Location.getForegroundPermissionsAsync();
    let granted = current.status === "granted";
    if (!granted) {
      const result = await Location.requestForegroundPermissionsAsync();
      granted = result.status === "granted";
    }
    setLocationEnabled(granted);
    if (!granted) {
      setStatus("prompt");
      return;
    }
    setStatus("loading");
    applyResult(await loadCinemas(setLocationEnabled));
  }, [setLocationEnabled, applyResult]);

  return {
    status,
    cinemas,
    position,
    error,
    errorReason,
    enable,
    retry,
    refresh,
  };
}
