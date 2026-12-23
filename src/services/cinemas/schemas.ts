import { z } from "zod";

// Overpass elements: nodes carry lat/lon directly, ways only via their center
const overpassElementSchema = z.object({
  type: z.enum(["node", "way", "relation"]),
  id: z.number(),
  lat: z.number().optional(),
  lon: z.number().optional(),
  center: z.object({ lat: z.number(), lon: z.number() }).optional(),
  tags: z.object({ name: z.string().optional() }).default({}),
});

export const overpassResponseSchema = z.object({
  elements: z.array(overpassElementSchema).default([]),
});

export type OverpassElement = z.infer<typeof overpassElementSchema>;
