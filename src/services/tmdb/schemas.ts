import { z } from "zod";

const movieResultSchema = z.object({
  id: z.number(),
  title: z.string().default(""),
  release_date: z.string().default(""),
  vote_average: z.number().default(0),
  poster_path: z.string().nullable().default(null),
  backdrop_path: z.string().nullable().default(null),
  genre_ids: z.array(z.number()).default([]),
});

const tvResultSchema = z.object({
  id: z.number(),
  name: z.string().default(""),
  first_air_date: z.string().default(""),
  vote_average: z.number().default(0),
  poster_path: z.string().nullable().default(null),
  backdrop_path: z.string().nullable().default(null),
  genre_ids: z.array(z.number()).default([]),
});

// /search/multi mixes movies, TV shows and people in one response
const multiResultSchema = z.object({
  media_type: z.enum(["movie", "tv", "person"]),
  id: z.number(),
  title: z.string().optional(),
  name: z.string().optional(),
  release_date: z.string().optional(),
  first_air_date: z.string().optional(),
  vote_average: z.number().default(0),
  poster_path: z.string().nullable().default(null),
  backdrop_path: z.string().nullable().default(null),
});

const paged = <T extends z.ZodTypeAny>(itemSchema: T) =>
  z.object({
    page: z.number().default(0),
    results: z.array(itemSchema),
  });

export const popularMoviesSchema = paged(movieResultSchema);
export const popularTvSchema = paged(tvResultSchema);
export const trendingMoviesSchema = paged(movieResultSchema);
export const upcomingMoviesSchema = paged(movieResultSchema);
export const onTheAirTvSchema = paged(tvResultSchema);
export const searchMultiSchema = paged(multiResultSchema);

export const genreListSchema = z.object({
  genres: z.array(z.object({ id: z.number(), name: z.string() })),
});

export type MovieResult = z.infer<typeof movieResultSchema>;
export type TvResult = z.infer<typeof tvResultSchema>;
export type MultiResult = z.infer<typeof multiResultSchema>;
