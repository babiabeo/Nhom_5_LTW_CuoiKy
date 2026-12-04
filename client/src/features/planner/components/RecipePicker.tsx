import type { RecipeSummary } from "@/api/recipe.api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface RecipePickerProps {
  title: string;
  recipes: RecipeSummary[];
  hasData: boolean;
  keyword: string;
  page: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
  onKeywordChange: (keyword: string) => void;
  onPageChange: (page: number) => void;
  onPick: (recipeId: string) => void;
  onClose: () => void;
}

function RecipePicker({
  title,
  recipes,
  hasData,
  keyword,
  page,
  totalPages,
  loading,
  error,
  onKeywordChange,
  onPageChange,
  onPick,
  onClose,
}: RecipePickerProps) {
  return (
    <Card className="print:hidden">
      <CardContent className="space-y-3 p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">{title}</h2>
          <Button size="sm" variant="ghost" onClick={onClose}>
            Đóng
          </Button>
        </div>
        <Input
          value={keyword}
          onChange={(event) => onKeywordChange(event.target.value)}
          placeholder="Tìm theo tên công thức..."
        />
        {error && <p className="text-sm text-destructive">{error}</p>}
        {loading && <p className="text-sm">Đang tải...</p>}
        {hasData && recipes.length === 0 && (
          <p className="text-sm">Không tìm thấy công thức.</p>
        )}
        <ul className="divide-y">
          {recipes.map((recipe) => (
            <li
              key={recipe._id}
              className="flex items-center justify-between py-2"
            >
              <span>
                {recipe.title} ({recipe.cookingTime} phút)
              </span>
              <Button size="sm" onClick={() => onPick(recipe._id)}>
                Chọn
              </Button>
            </li>
          ))}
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
      </CardContent>
    </Card>
  );
}

export { RecipePicker };
