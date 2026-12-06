import { useMemo } from "react";

import { featured } from "../data/featured";
import { movies } from "../data/movies";
import { tvShows } from "../data/tv-shows";
import type { MediaFilter, MediaItem } from "../types";

const allMedia: MediaItem[] = [...movies, ...tvShows];

export function useHome(query: string, filter: MediaFilter) {
  const searching = query.trim().length > 0;

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allMedia.filter(
      (item) =>
        (filter === "all" || item.type === filter) &&
        (!q || item.title.toLowerCase().includes(q)),
    );
  }, [query, filter]);

  return { featured, searching, items };
}
