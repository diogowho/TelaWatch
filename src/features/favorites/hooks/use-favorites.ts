import { useCallback } from "react";
import { Alert } from "react-native";

import { useTranslation } from "@/i18n";
import type { MediaItem } from "@/types/media";

import { useFavoritesStore } from "../store";
import type { FavoriteEntry } from "../types";
import { MAX_FAVORITES } from "../types";

/** The favorite entry for one media id, if it is a favorite */
export function useFavoriteEntry(mediaId: string): FavoriteEntry | undefined {
  return useFavoritesStore((state) => state.byId.get(mediaId));
}

/** The favorites actions, stable across renders */
export function useFavoritesActions() {
  const { t } = useTranslation();
  const add = useFavoritesStore((state) => state.add);
  const remove = useFavoritesStore((state) => state.remove);
  const dismissError = useFavoritesStore((state) => state.dismissError);
  // Wraps the store add so every caller gets feedback when the limit of
  // favorites is hit, without each call site handling the result itself
  const addWithLimitAlert = useCallback(
    async (media: MediaItem) => {
      const result = await add(media);
      if (result === "limit-reached") {
        Alert.alert(
          t("favorites.limitTitle"),
          t("favorites.limitMessage", { max: MAX_FAVORITES }),
        );
      }
    },
    [add, t],
  );
  return { add: addWithLimitAlert, remove, dismissError };
}
