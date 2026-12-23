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

const genreSchema = z.object({ id: z.number(), name: z.string() });

const imagePaths = {
  poster_path: z.string().nullable().default(null),
  backdrop_path: z.string().nullable().default(null),
};

export const movieDetailsSchema = z.object({
  id: z.number(),
  title: z.string().default(""),
  overview: z.string().default(""),
  release_date: z.string().default(""),
  vote_average: z.number().default(0),
  vote_count: z.number().default(0),
  runtime: z.number().nullable().default(null),
  genres: z.array(genreSchema).default([]),
  ...imagePaths,
});

export const tvDetailsSchema = z.object({
  id: z.number(),
  name: z.string().default(""),
  overview: z.string().default(""),
  first_air_date: z.string().default(""),
  vote_average: z.number().default(0),
  vote_count: z.number().default(0),
  episode_run_time: z.array(z.number()).default([]),
  genres: z.array(genreSchema).default([]),
  created_by: z.array(z.object({ name: z.string() })).default([]),
  ...imagePaths,
});

export const movieCreditsSchema = z.object({
  cast: z
    .array(
      z.object({
        id: z.number(),
        name: z.string().default(""),
        character: z.string().default(""),
        profile_path: z.string().nullable().default(null),
      }),
    )
    .default([]),
  crew: z
    .array(
      z.object({
        id: z.number(),
        name: z.string().default(""),
        job: z.string().default(""),
      }),
    )
    .default([]),
});

// TV uses aggregate_credits: roles/jobs are arrays instead of single fields
export const tvCreditsSchema = z.object({
  cast: z
    .array(
      z.object({
        id: z.number(),
        name: z.string().default(""),
        profile_path: z.string().nullable().default(null),
        roles: z
          .array(z.object({ character: z.string().default("") }))
          .default([]),
      }),
    )
    .default([]),
  crew: z
    .array(
      z.object({
        id: z.number(),
        name: z.string().default(""),
        jobs: z.array(z.object({ job: z.string().default("") })).default([]),
      }),
    )
    .default([]),
});

export const videosSchema = z.object({
  results: z
    .array(
      z.object({
        key: z.string(),
        site: z.string().default(""),
        type: z.string().default(""),
        official: z.boolean().default(false),
      }),
    )
    .default([]),
});

const providerSchema = z.object({
  provider_id: z.number(),
  provider_name: z.string().default(""),
  logo_path: z.string().nullable().default(null),
});

const countryProvidersSchema = z.object({
  flatrate: z.array(providerSchema).nullish(),
  free: z.array(providerSchema).nullish(),
  ads: z.array(providerSchema).nullish(),
  rent: z.array(providerSchema).nullish(),
  buy: z.array(providerSchema).nullish(),
});

export const providersSchema = z.object({
  // The API returns every country at once, keyed by ISO code
  results: z.record(z.string(), countryProvidersSchema).default({}),
});

// Movie age ratings live in release_dates, one entry per country
export const movieReleaseDatesSchema = z.object({
  results: z
    .array(
      z.object({
        iso_3166_1: z.string(),
        release_dates: z
          .array(z.object({ certification: z.string().default("") }))
          .default([]),
      }),
    )
    .default([]),
});

// TV age ratings live in content_ratings
export const tvContentRatingsSchema = z.object({
  results: z
    .array(
      z.object({
        iso_3166_1: z.string(),
        rating: z.string().default(""),
      }),
    )
    .default([]),
});

export type MovieResult = z.infer<typeof movieResultSchema>;
export type TvResult = z.infer<typeof tvResultSchema>;
export type MultiResult = z.infer<typeof multiResultSchema>;
