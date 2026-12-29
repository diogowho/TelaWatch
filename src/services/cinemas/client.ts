import { fetchCached } from "@/services/api";

import { overpassResponseSchema, type OverpassElement } from "./schemas";
import type { Cinema } from "./types";

// Public Overpass mirrors, tried in order until one answers with valid JSON
const OVERPASS_ENDPOINTS = [
  "https://overpass.openstreetmap.fr/api/interpreter",
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];
const SEARCH_RADIUS_METERS = 5000;

// Cinemas shouldn't move, so cache a whole day. The cache key is rounded to
// ~100m so small location changes still hit the cache
const TTL = 24 * 60 * 60 * 1000;

function cinemaQuery(latitude: number, longitude: number): string {
  const around = `around:${SEARCH_RADIUS_METERS},${latitude},${longitude}`;
  return `[out:json][timeout:25];(node["amenity"="cinema"](${around});way["amenity"="cinema"](${around}););out center tags;`;
}

function distanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const radiusEarthKm = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return radiusEarthKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function toCinema(
  element: OverpassElement,
  from: { latitude: number; longitude: number },
): Cinema | null {
  const latitude = element.lat ?? element.center?.lat;
  const longitude = element.lon ?? element.center?.lon;
  if (latitude === undefined || longitude === undefined) return null;
  return {
    id: `${element.type}-${element.id}`,
    name: element.tags.name ?? "Cinema",
    latitude,
    longitude,
    distanceKm: distanceKm(from.latitude, from.longitude, latitude, longitude),
  };
}

// Real cinemas around a location, nearest first
export async function getNearbyCinemas(
  latitude: number,
  longitude: number,
  forceRefresh = false,
): Promise<Cinema[]> {
  const cacheKey = `overpass:cinemas:${latitude.toFixed(3)},${longitude.toFixed(3)}`;
  // Overpass answers 406 to requests without a User-Agent
  const init: RequestInit = {
    headers: {
      "User-Agent": "TelaWatch/1.0 (https://github.com/diogowho/TelaWatch)",
    },
  };
  const query = encodeURIComponent(cinemaQuery(latitude, longitude));
  let lastError: unknown = null;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const data = await fetchCached(
        cacheKey,
        `${endpoint}?data=${query}`,
        overpassResponseSchema,
        TTL,
        init,
        { forceRefresh },
      );
      return data.elements
        .map((element) => toCinema(element, { latitude, longitude }))
        .filter((cinema): cinema is Cinema => cinema !== null)
        .sort((a, b) => a.distanceKm - b.distanceKm);
    } catch (error) {
      // This mirror is saturated or unreachable, try the next one
      lastError = error;
    }
  }
  throw lastError;
}
