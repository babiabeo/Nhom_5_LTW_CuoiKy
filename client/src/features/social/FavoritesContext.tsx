import { useEffect, useState, type ReactNode } from "react";
import { toast } from "@/components/ui/toast";
import { USERS_API } from "@/api/user.api";
import { useAuth } from "@/contexts/AuthContext";
import {
  FavoritesContext,
  type FavoritesContextValue,
} from "./useFavorites";

function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [state, setState] = useState<{
    userId: string;
    ids: string[];
  } | null>(null);

  useEffect(() => {
    if (!user) {
      return;
    }

    const controller = new AbortController();

    USERS_API.getMe(controller.signal)
      .then((me) => {
        setState({ userId: me._id, ids: me.favorites ?? [] });
      })
      .catch(() => {});

    return () => controller.abort();
  }, [user]);

  const favoriteIds = user
    ? state && state.userId === user._id
      ? state.ids
      : (user.favorites ?? [])
    : [];

  const favoriteSet = new Set(favoriteIds);

  const isFavorite = (recipeId: string) => favoriteSet.has(recipeId);

  const toggle = async (recipeId: string) => {
    if (!user) {
      return;
    }

    const previousIds = favoriteIds;
    const nextIds = favoriteSet.has(recipeId)
      ? previousIds.filter((id) => id !== recipeId)
      : [...previousIds, recipeId];

    setState({ userId: user._id, ids: nextIds });

    try {
      const result = await USERS_API.updateFavorites(recipeId);
      setState({ userId: user._id, ids: result.favorites });
    } catch (error) {
      setState({ userId: user._id, ids: previousIds });
      toast.add({
        type: "error",
        description:
          (error as { message?: string })?.message ||
          "Không thể cập nhật danh sách yêu thích.",
        priority: "high",
      });
    }
  };

  const value: FavoritesContextValue = {
    favoriteIds,
    isFavorite,
    toggle,
  };

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

export { FavoritesProvider };
export type { FavoritesContextValue };
