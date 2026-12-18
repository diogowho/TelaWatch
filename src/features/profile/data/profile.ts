import type { MediaItem } from "@/types/media";

// TODO: Store in Firebase
export interface ProfileStats {
  watched: number;
  watchlist: number;
  following: number;
  followers: number;
}

export const mockBio =
  "Film & TV addict. Currently rewatching everything I loved as a kid.";

export const mockStats: ProfileStats = {
  watched: 132,
  watchlist: 27,
  following: 184,
  followers: 1204,
};

export const mockFavorites: MediaItem[] = [
  {
    id: "movie-155",
    type: "movie",
    title: "The Dark Knight",
    year: 2008,
    genre: "Action",
    rating: 9.0,
    posterUrl:
      "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    backdropUrl: null,
    posterColor: "#2D4A6B",
  },
  {
    id: "movie-27205",
    type: "movie",
    title: "Interstellar",
    year: 2014,
    genre: "Sci-Fi",
    rating: 8.6,
    posterUrl:
      "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    backdropUrl: null,
    posterColor: "#4A3D6B",
  },
  {
    id: "movie-14160",
    type: "movie",
    title: "Inception",
    year: 2010,
    genre: "Sci-Fi",
    rating: 8.8,
    posterUrl:
      "https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
    backdropUrl: null,
    posterColor: "#8A2D3D",
  },
];
