import { createContext, useContext, type ReactNode } from "react";

export interface FavoritesContextValue {
  favoriteIds: string[];
  isFavorite: (recipeId: string) => boolean;
  toggle: (recipeId: string) => Promise<void>;
}

const FavoritesContext = createContext<FavoritesContextValue>({
  favoriteIds: [],
  isFavorite: () => false,
  toggle: async () => {},
});

function FavoritesProvider({ children }: { children: ReactNode }) {
  const value: FavoritesContextValue = {
    favoriteIds: [],
    isFavorite: () => false,
    toggle: async () => {},
  };

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

const useFavorites = () => useContext(FavoritesContext);

// eslint-disable-next-line react-refresh/only-export-components
export { FavoritesProvider, useFavorites };
