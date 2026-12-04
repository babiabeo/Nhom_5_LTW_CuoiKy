import type { RecipeSummary } from "@/api/recipe.api";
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
              <span className="min-w-0">
                <span className="block truncate font-medium">{recipe.title}</span>
                <span className="text-sm text-muted-foreground">
                  {recipe.cookingTime} phút
                </span>
              </span>
              <Button
                size="sm"
                variant={isSelected ? "secondary" : "default"}
                aria-pressed={isSelected}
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
          size="sm"
          variant="outline"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Trước
        </Button>
        <span className="text-sm">
          Trang {page} / {totalPages}
        </span>
        <Button
          size="sm"
          variant="outline"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Tiếp
        </Button>
      </div>
    </div>
  );
}

export { RecipeSearchList };
