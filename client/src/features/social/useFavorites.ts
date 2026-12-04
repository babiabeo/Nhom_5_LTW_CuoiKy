import { createContext, useContext } from "react";

export interface FavoritesContextValue {
  favoriteIds: string[];
  isFavorite: (recipeId: string) => boolean;
  toggle: (recipeId: string) => Promise<void>;
}

export const FavoritesContext = createContext<FavoritesContextValue>({
  favoriteIds: [],
  isFavorite: () => false,
  toggle: async () => {},
});

export function useFavorites() {
  return useContext(FavoritesContext);
}
