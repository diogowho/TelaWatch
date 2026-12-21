import { z } from "zod";

// Firestore Timestamps expose seconds/nanoseconds. serverTimestamp() fields
// come back as null in local snapshots until the server resolves them
export const timestampSchema = z
  .object({ seconds: z.number(), nanoseconds: z.number() })
  .nullable()
  .transform((value) =>
    value ? new Date(value.seconds * 1000 + value.nanoseconds / 1e6) : null,
  );

// Shape of a MediaItem as stored inside Firestore documents
export const storedMediaSchema = z.object({
  id: z.string(),
  type: z.enum(["movie", "tv"]),
  title: z.string(),
  year: z.number(),
  genre: z.string(),
  rating: z.number(),
  posterUrl: z.string().nullable(),
  backdropUrl: z.string().nullable(),
  // default(null) keeps documents written before this field existed valid
  releaseDate: z.string().nullable().default(null),
  posterColor: z.string(),
});
