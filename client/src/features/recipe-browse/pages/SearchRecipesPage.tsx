import { useMemo, useState, type FormEvent, type KeyboardEvent } from "react";
import { Link } from "react-router";
import {
  RiAddLine,
  RiSearchLine,
  RiSparkling2Line,
  RiCloseLine,
} from "@remixicon/react";
import { RECIPES_API } from "@/api/recipe.api";
import { EmptyState } from "@/components/shared/EmptyState";
import { RecipeCard } from "@/components/shared/RecipeCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import { useFetch } from "@/hooks/useFetch";
import { useDebounce } from "@/hooks/useDebounce";
import { Kbd } from "@/components/ui/kbd";

export function SearchRecipesPage() {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState("");

  const ingredientsKey = ingredients.join(",");
  const debouncedKey = useDebounce(ingredientsKey, 400);

  const debouncedIngredients = useMemo(
    () => (debouncedKey ? debouncedKey.split(",") : []),
    [debouncedKey],
  );

  const suggestQuery = useFetch(
    (signal) => RECIPES_API.getSuggest(debouncedIngredients, signal),
    [debouncedKey],
    { enabled: debouncedIngredients.length > 0 },
  );

  const addIngredientsFromText = (raw: string) => {
    const parts = raw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (parts.length === 0) return;

    setIngredients((prev) => {
      const existing = new Set(prev.map((item) => item.toLowerCase()));
      const next = [...prev];
      parts.forEach((item) => {
        const lower = item.toLowerCase();
        if (!existing.has(lower)) {
          existing.add(lower);
          next.push(item);
        }
      });
      return next;
    });
    setInputValue("");
  };

  const removeIngredient = (target: string) => {
    setIngredients((prev) => prev.filter((item) => item !== target));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    addIngredientsFromText(inputValue);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addIngredientsFromText(inputValue);
    } else if (
      event.key === "Backspace" &&
      inputValue === "" &&
      ingredients.length > 0
    ) {
      setIngredients((prev) => prev.slice(0, -1));
    }
  };

  const sortedRecipes = useMemo(() => {
    if (debouncedIngredients.length === 0 || !suggestQuery.data?.recipes) {
      return [];
    }

    return [...suggestQuery.data.recipes].sort((a, b) => {
      if (b.matchCount !== a.matchCount) {
        return b.matchCount - a.matchCount;
      }
      const ratioA =
        a.totalIngredients > 0 ? a.matchCount / a.totalIngredients : 0;
      const ratioB =
        b.totalIngredients > 0 ? b.matchCount / b.totalIngredients : 0;
      return ratioB - ratioA;
    });
  }, [suggestQuery.data, debouncedIngredients.length]);

  return (
    <section className="space-y-6">
      <div className="space-y-1 border-b border-border pb-5">
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">
          Tìm công thức theo nguyên liệu
        </h1>
        <p className="text-sm text-muted-foreground">
          Nhập những nguyên liệu bạn đang có, nhấn <Kbd>Enter</Kbd> hoặc{" "}
          <Kbd>,</Kbd> (dấu phẩy) để thêm vào danh sách tìm kiếm.
        </p>
      </div>

      <Card>
        <CardContent className="space-y-4">
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <InputGroup className="h-8 flex-1 sm:h-9">
              <InputGroupAddon>
                <RiSearchLine
                  className="text-muted-foreground"
                  aria-hidden="true"
                />
              </InputGroupAddon>
              <InputGroupInput
                aria-label="Nhập nguyên liệu"
                placeholder="Ví dụ: thịt gà, cà chua, hành lá..."
                className="h-8 text-sm sm:h-9 sm:text-base"
                value={inputValue}
                onChange={(event) => setInputValue(event.target.value)}
                onKeyDown={handleKeyDown}
              />
            </InputGroup>
            <Button
              type="submit"
              size="lg"
              className="h-8 text-xs sm:h-9 sm:text-sm"
            >
              <RiAddLine data-icon="inline-start" />
              Thêm nguyên liệu
            </Button>
          </form>

          {ingredients.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {ingredients.map((item) => (
                <Badge
                  key={item}
                  variant="secondary"
                  className="h-7 gap-1.5 px-2.5 text-xs"
                >
                  <span>{item}</span>
                  <button
                    type="button"
                    aria-label={`Xóa nguyên liệu ${item}`}
                    className="rounded-full p-0.5 hover:bg-foreground/10"
                    onClick={() => removeIngredient(item)}
                  >
                    <RiCloseLine className="size-3" />
                  </button>
                </Badge>
              ))}
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => {
                  setIngredients([]);
                  setInputValue("");
                }}
              >
                Xóa tất cả
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {ingredients.length === 0 ? (
        <EmptyState
          icon={RiSparkling2Line}
          title="Chưa có nguyên liệu nào được chọn"
          description="Hãy nhập ít nhất một nguyên liệu ở phía trên để hệ thống gợi ý các món ăn phù hợp."
        />
      ) : suggestQuery.loading || ingredientsKey !== debouncedKey ? (
        <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="space-y-3 rounded-lg  p-3">
              <Skeleton className="aspect-4/3 w-full rounded-md" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-5 w-4/5" />
            </div>
          ))}
        </div>
      ) : suggestQuery.error ? (
        <EmptyState
          title="Không thể tìm gợi ý công thức"
          description={suggestQuery.error}
          action={{ label: "Thử lại", onClick: suggestQuery.refetch }}
        />
      ) : sortedRecipes.length === 0 ? (
        <EmptyState
          title="Không tìm thấy món ăn phù hợp"
          description="Thử nhập tên nguyên liệu phổ biến hơn hoặc bớt một vài nguyên liệu."
        />
      ) : (
        <section className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Tìm thấy{" "}
            <strong className="text-foreground">{sortedRecipes.length}</strong>{" "}
            công thức phù hợp (ưu tiên món khớp nhiều nguyên liệu nhất)
          </p>

          <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {sortedRecipes.map((recipe) => {
              const ratio =
                recipe.totalIngredients > 0
                  ? Math.min(
                      100,
                      Math.round(
                        (recipe.matchCount / recipe.totalIngredients) * 100,
                      ),
                    )
                  : 0;

              return (
                <div key={recipe._id} className="flex flex-col gap-2">
                  <div className="space-y-1.5 rounded-lg  bg-card px-3 py-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-primary">
                        Khớp {recipe.matchCount}/{recipe.totalIngredients}{" "}
                        nguyên liệu
                      </span>
                      <span className="tabular-nums text-muted-foreground">
                        {ratio}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${ratio}%` }}
                      />
                    </div>
                  </div>
                  <Link
                    to={`/recipes/${recipe._id}`}
                    className="block flex-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <RecipeCard recipe={recipe} />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </section>
  );
}
