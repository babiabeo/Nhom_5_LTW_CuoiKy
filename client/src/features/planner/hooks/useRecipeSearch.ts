import { useEffect, useState } from "react";
import type { RecipeSummary } from "@/api/recipe.api";
import { RECIPES_API } from "@/api/recipe.api";

type RecipeSearchData = Awaited<ReturnType<typeof RECIPES_API.getAll>>;

interface SearchResult {
  key: string;
  session: number;
  data: RecipeSearchData | null;
  error: string | null;
}

interface UseRecipeSearchResult {
  recipes: RecipeSummary[];
  hasData: boolean;
  loading: boolean;
  error: string | null;
  keyword: string;
  page: number;
  totalPages: number;
  setKeyword: (keyword: string) => void;
  setPage: (page: number) => void;
  reset: () => void;
}

function useRecipeSearch(enabled: boolean): UseRecipeSearchResult {
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [searchSession, setSearchSession] = useState(0);
  const [settled, setSettled] = useState<SearchResult | null>(null);
  const key = JSON.stringify([searchSession, keyword, page]);

  useEffect(() => {
    if (!enabled) return undefined;

    const controller = new AbortController();
    const requestKey = JSON.stringify([searchSession, keyword, page]);

    const loadRecipes = async () => {
      try {
        const data = await RECIPES_API.getAll(
          { search: keyword || undefined, status: "approved", page, limit: 5 },
          controller.signal,
        );
        if (!controller.signal.aborted) {
          setSettled({
            key: requestKey,
            session: searchSession,
            data,
            error: null,
          });
        }
      } catch (requestError) {
        if (controller.signal.aborted) return;
        setSettled((previous) => ({
          key: requestKey,
          session: searchSession,
          data:
            previous?.session === searchSession ? previous.data : null,
          error:
            requestError instanceof Error
              ? requestError.message
              : "Không thể tải dữ liệu",
        }));
      }
    };

    void loadRecipes();
    return () => controller.abort();
  }, [enabled, keyword, page, searchSession]);

  const reset = () => {
    setKeyword("");
    setPage(1);
    setSearchSession((session) => session + 1);
  };

  const current = settled?.key === key ? settled : null;
  const visibleData =
    settled?.session === searchSession ? settled.data : null;

  return {
    recipes: visibleData?.recipes ?? [],
    hasData: visibleData !== null,
    loading: enabled && current === null,
    error: current?.error ?? null,
    keyword,
    page,
    totalPages: visibleData?.pagination.totalPages ?? 1,
    setKeyword,
    setPage,
    reset,
  };
}

export { useRecipeSearch };
