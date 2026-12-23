export interface Cinema {
  /** Stable id from the Overpass element, e.g. "node-123" */
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  /** Distance from the device location, in kilometres */
  distanceKm: number;
}
