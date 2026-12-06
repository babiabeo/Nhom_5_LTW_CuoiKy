import { useState } from "react";
import type { RecipeSummary } from "@/api/recipe.api";
import {
  ChevronLeft,
  ChevronRight,
  UtensilsIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface RecipeSearchListProps {
  recipes: RecipeSummary[];
  selectedRecipeId: string | null;
  keyword: string;
  page: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
  hasData: boolean;
  onKeywordChange: (keyword: string) => void;
  onPageChange: (page: number) => void;
  onPick: (recipeId: string) => void;
}

function RecipeSearchList({
  recipes,
  selectedRecipeId,
  keyword,
  page,
  totalPages,
  loading,
  error,
  hasData,
  onKeywordChange,
  onPageChange,
  onPick,
}: RecipeSearchListProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <div className="flex min-h-0 flex-col gap-3 px-5 pb-5">
      <Input
        value={keyword}
        onChange={(event) => onKeywordChange(event.target.value)}
        placeholder="Tìm theo tên công thức..."
        aria-label="Tìm theo tên công thức"
      />
      {loading && <p className="text-sm">Đang tải...</p>}
      {error && <p className="text-sm text-destructive">{error}</p>}
      {hasData && recipes.length === 0 && (
        <p className="text-sm">Không tìm thấy công thức</p>
      )}
      <ul className="max-h-[min(50dvh,24rem)] overflow-y-auto divide-y rounded-md border">
        {recipes.map((recipe) => {
          const isSelected = recipe._id === selectedRecipeId;

          return (
            <li
              key={recipe._id}
              className="flex items-center justify-between gap-3 p-3"
            >
              <span className="flex min-w-0 items-center gap-3">
                {recipe.imageUrl && !failedImages[recipe._id] ? (
                  <img
                    src={recipe.imageUrl}
                    alt={recipe.title}
                    loading="lazy"
                    className="size-14 shrink-0 rounded-md object-cover"
                    onError={() =>
                      setFailedImages((previous) => ({
                        ...previous,
                        [recipe._id]: true,
                      }))
                    }
                  />
                ) : (
                  <span
                    className="flex size-14 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground"
                    aria-hidden="true"
                  >
                    <UtensilsIcon className="size-6" />
                  </span>
                )}
                <span className="min-w-0">
                  <span className="block truncate font-medium">
                    {recipe.title}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {recipe.cookingTime} phút
                  </span>
                </span>
              </span>
              <Button
                size="sm"
                variant={isSelected ? "secondary" : "default"}
                aria-pressed={isSelected}
                disabled={isSelected}
                onClick={() => onPick(recipe._id)}
              >
                {isSelected ? "Đang chọn" : "Chọn"}
              </Button>
            </li>
          );
        })}
      </ul>
      <div className="flex items-center justify-center gap-3">
        <Button
          size="icon"
          variant="outline"
          disabled={page <= 1}
          aria-label="Trang trước"
          title="Trang trước"
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft aria-hidden="true" />
        </Button>
        <span className="text-sm">
          Trang {page} / {totalPages}
        </span>
        <Button
          size="icon"
          variant="outline"
          disabled={page >= totalPages}
          aria-label="Trang tiếp theo"
          title="Trang tiếp theo"
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

export { RecipeSearchList };
