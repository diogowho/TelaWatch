import type { FeaturedItem } from "../types";

import { nearbyCinemas } from "./cinemas";
import { movies } from "./movies";

export const featured: FeaturedItem = {
  media: movies[0],
  cinema: nearbyCinemas[0],
  nextSession: "21:30",
};
