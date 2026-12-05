import { useEffect, useState } from "react";
import type { RecipeSummary } from "@/api/recipe.api";
import { RECIPES_API } from "@/api/recipe.api";

type RecipeSearchData = Awaited<ReturnType<typeof RECIPES_API.getAll>>;

interface SearchResult {
  key: string;
  data: RecipeSearchData | null;
  error: string | null;
}

interface UseRecipeSearchResult {
  recipes: RecipeSummary[];
  hasData: boolean;
  loading: boolean;
  error: string | null;
  totalPages: number;
}

function useRecipeSearch(
  keyword: string,
  page: number,
  enabled: boolean,
): UseRecipeSearchResult {
  const [settled, setSettled] = useState<SearchResult | null>(null);
  const key = JSON.stringify([keyword, page]);

  useEffect(() => {
    if (!enabled) return undefined;

    const controller = new AbortController();
    const requestKey = JSON.stringify([keyword, page]);

    const loadRecipes = async () => {
      try {
        const data = await RECIPES_API.getAll(
          { search: keyword || undefined, status: "approved", page, limit: 5 },
          controller.signal,
        );
        if (!controller.signal.aborted) {
          setSettled({
            key: requestKey,
            data,
            error: null,
          });
        }
      } catch (requestError) {
        if (controller.signal.aborted) return;
        setSettled((previous) => ({
          key: requestKey,
          data: previous?.data ?? null,
          error:
            requestError instanceof Error
              ? requestError.message
              : "Không thể tải dữ liệu",
        }));
      }
    };

    void loadRecipes();
    return () => controller.abort();
  }, [enabled, keyword, page]);

  const current = settled?.key === key ? settled : null;
  const visibleData = settled?.data ?? null;

  return {
    recipes: visibleData?.recipes ?? [],
    hasData: visibleData !== null,
    loading: enabled && current === null,
    error: current?.error ?? null,
    totalPages: visibleData?.pagination.totalPages ?? 1,
  };
}

export { useRecipeSearch };
