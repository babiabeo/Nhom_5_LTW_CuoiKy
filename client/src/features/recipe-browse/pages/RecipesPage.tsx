import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { FilterXIcon, SearchIcon, UtensilsIcon } from "lucide-react";
import { CATEGORIES_API } from "@/api/category.api";
import { RECIPES_API, type RecipeSummary } from "@/api/recipe.api";
import { EmptyState } from "@/components/shared/EmptyState";
import { RecipeCard } from "@/components/shared/RecipeCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useFetch } from "@/hooks/useFetch";
import { useDebounce } from "../useDebounce";

type Difficulty = RecipeSummary["difficulty"];
type SortOption = "newest" | "oldest" | "rating" | "quickest";

const DIFFICULTIES: Difficulty[] = ["Dễ", "Trung bình", "Khó"];
const VALID_SORTS: SortOption[] = ["newest", "oldest", "rating", "quickest"];
const PAGE_LIMIT = 9;

function parsePage(raw: string | null): number {
  const num = Number(raw);
  return Number.isInteger(num) && num >= 1 ? num : 1;
}

function parsePositiveNumber(raw: string | null): number | undefined {
  if (!raw) return undefined;
  const num = Number(raw);
  return Number.isFinite(num) && num > 0 ? num : undefined;
}

function getPageNumbers(current: number, total: number): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }
  const pages: Array<number | "ellipsis"> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("ellipsis");
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }
  if (end < total - 1) pages.push("ellipsis");
  pages.push(total);
  return pages;
}

export function RecipesPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const urlSearch = searchParams.get("search") ?? "";
  const selectedCategories = useMemo(
    () =>
      (searchParams.get("categories") ?? "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    [searchParams],
  );
  const selectedDifficulties = useMemo(
    () =>
      (searchParams.get("difficulty") ?? "")
        .split(",")
        .filter((item): item is Difficulty =>
          DIFFICULTIES.includes(item as Difficulty),
        ),
    [searchParams],
  );
  const maxTimeParam = searchParams.get("maxTime") ?? "";
  const minRatingParam = searchParams.get("minRating") ?? "";
  const rawSort = searchParams.get("sort");
  const sort: SortOption = VALID_SORTS.includes(rawSort as SortOption)
    ? (rawSort as SortOption)
    : "newest";
  const page = parsePage(searchParams.get("page"));

  const [searchInput, setSearchInput] = useState(urlSearch);
const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);
if (urlSearch !== prevUrlSearch) {
  setPrevUrlSearch(urlSearch);
  setSearchInput(urlSearch);
}
const debouncedSearch = useDebounce(searchInput, 400);
const prevDebouncedRef = useRef(debouncedSearch);

  useEffect(() => {
    if (prevDebouncedRef.current === debouncedSearch) return;
    prevDebouncedRef.current = debouncedSearch;

    const normalized = debouncedSearch.trim();
    if (normalized === urlSearch) return;

    const next = new URLSearchParams(searchParams);
    if (normalized) {
      next.set("search", normalized);
    } else {
      next.delete("search");
    }
    next.delete("page");
    setSearchParams(next, { replace: true });
  }, [debouncedSearch, urlSearch, searchParams, setSearchParams]);

  const categoriesQuery = useFetch(
    (signal) => CATEGORIES_API.getAll(signal),
    [],
  );

  const maxTime = parsePositiveNumber(maxTimeParam);
  const minRating = parsePositiveNumber(minRatingParam);

  const recipesQuery = useFetch(
    (signal) =>
      RECIPES_API.getAll(
        {
          search: urlSearch || undefined,
          categories: selectedCategories.length ? selectedCategories : undefined,
          difficulty: selectedDifficulties.length
            ? selectedDifficulties
            : undefined,
          maxTime,
          minRating,
          sort,
          page,
          limit: PAGE_LIMIT,
        },
        signal,
      ),
    [
      urlSearch,
      selectedCategories.join(","),
      selectedDifficulties.join(","),
      maxTime ?? "",
      minRating ?? "",
      sort,
      page,
    ],
  );

  const updateParams = (
    updates: Record<string, string | string[] | null>,
    resetPage = true,
  ) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      next.delete(key);
      if (Array.isArray(value)) {
        if (value.length > 0) {
          next.set(key, value.join(","));
        }
      } else if (value !== null && value !== "") {
        next.set(key, value);
      }
    });
    if (resetPage) {
      next.delete("page");
    }
    setSearchParams(next);
  };

  const toggleCategory = (categoryId: string) => {
    const nextCategories = selectedCategories.includes(categoryId)
      ? selectedCategories.filter((id) => id !== categoryId)
      : [...selectedCategories, categoryId];
    updateParams({ categories: nextCategories });
  };

  const toggleDifficulty = (level: Difficulty) => {
    const nextDifficulties = selectedDifficulties.includes(level)
      ? selectedDifficulties.filter((item) => item !== level)
      : [...selectedDifficulties, level];
    updateParams({ difficulty: nextDifficulties });
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setSearchParams({});
  };

  const hasActiveFilters = Boolean(
    urlSearch ||
      selectedCategories.length > 0 ||
      selectedDifficulties.length > 0 ||
      maxTimeParam ||
      minRatingParam ||
      sort !== "newest",
  );

  const recipes = recipesQuery.data?.recipes ?? [];
  const pagination = recipesQuery.data?.pagination;
  const totalPages = Math.max(1, pagination?.totalPages ?? 1);
  const pageNumbers = getPageNumbers(page, totalPages);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold sm:text-3xl">
            Danh sách công thức
          </h1>
          <p className="text-sm text-muted-foreground">
            {pagination
              ? `Tìm thấy ${pagination.total} công thức`
              : "Khám phá và lọc công thức theo nhu cầu của bạn"}
          </p>
        </div>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link to="/search" />}
        >
          <UtensilsIcon data-icon="inline-start" />
          Tìm theo nguyên liệu
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
        <aside>
          <Card className="sticky top-6">
            <CardHeader className="flex flex-row items-center justify-between border-b">
              <CardTitle>Bộ lọc</CardTitle>
              {hasActiveFilters && (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={handleResetFilters}
                >
                  <FilterXIcon data-icon="inline-start" />
                  Xóa lọc
                </Button>
              )}
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="recipe-search">Tìm theo tên món</Label>
                <div className="relative">
                  <SearchIcon
                    className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <Input
                    id="recipe-search"
                    placeholder="Nhập tên món ăn..."
                    className="pl-8"
                    value={searchInput}
                    onChange={(event) => setSearchInput(event.target.value)}
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-2.5">
                <span className="text-xs font-medium">Loại món</span>
                {categoriesQuery.loading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-4 w-4/5" />
                  </div>
                ) : (categoriesQuery.data ?? []).length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    Không có danh mục nào.
                  </p>
                ) : (
                  <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                    {(categoriesQuery.data ?? []).map((category) => {
                      const checked = selectedCategories.includes(category._id);
                      return (
                        <Label
                          key={category._id}
                          className="cursor-pointer font-normal"
                        >
                          <Checkbox
                            checked={checked}
                            onCheckedChange={() => toggleCategory(category._id)}
                          />
                          <span className="truncate">{category.name}</span>
                        </Label>
                      );
                    })}
                  </div>
                )}
              </div>

              <Separator />

              <div className="space-y-2.5">
                <span className="text-xs font-medium">Độ khó</span>
                <div className="space-y-2">
                  {DIFFICULTIES.map((level) => {
                    const checked = selectedDifficulties.includes(level);
                    return (
                      <Label
                        key={level}
                        className="cursor-pointer font-normal"
                      >
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() => toggleDifficulty(level)}
                        />
                        <span>{level}</span>
                      </Label>
                    );
                  })}
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="filter-max-time">Thời gian tối đa</Label>
                <select
                  id="filter-max-time"
                  className="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
                  value={maxTimeParam}
                  onChange={(event) =>
                    updateParams({ maxTime: event.target.value || null })
                  }
                >
                  <option value="">Tất cả thời gian</option>
                  <option value="15">Tối đa 15 phút</option>
                  <option value="30">Tối đa 30 phút</option>
                  <option value="45">Tối đa 45 phút</option>
                  <option value="60">Tối đa 60 phút</option>
                  <option value="120">Tối đa 120 phút</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="filter-min-rating">Đánh giá tối thiểu</Label>
                <select
                  id="filter-min-rating"
                  className="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
                  value={minRatingParam}
                  onChange={(event) =>
                    updateParams({ minRating: event.target.value || null })
                  }
                >
                  <option value="">Tất cả đánh giá</option>
                  <option value="4.5">Từ 4.5 sao trở lên</option>
                  <option value="4">Từ 4 sao trở lên</option>
                  <option value="3">Từ 3 sao trở lên</option>
                  <option value="2">Từ 2 sao trở lên</option>
                </select>
              </div>
            </CardContent>
          </Card>
        </aside>

        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {selectedCategories.length > 0 && (
                <Badge variant="secondary">
                  {selectedCategories.length} loại món
                </Badge>
              )}
              {selectedDifficulties.map((level) => (
                <Badge key={level} variant="secondary">
                  {level}
                </Badge>
              ))}
              {maxTime && (
                <Badge variant="secondary">≤ {maxTime} phút</Badge>
              )}
              {minRating && (
                <Badge variant="secondary">≥ {minRating} sao</Badge>
              )}
              {!hasActiveFilters && (
                <span className="text-xs text-muted-foreground">
                  Hiển thị tất cả công thức
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Label htmlFor="sort-recipes" className="text-xs text-muted-foreground">
                Sắp xếp:
              </Label>
              <select
                id="sort-recipes"
                className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                value={sort}
                onChange={(event) =>
                  updateParams({ sort: event.target.value })
                }
              >
                <option value="newest">Mới nhất</option>
                <option value="rating">Đánh giá cao nhất</option>
                <option value="quickest">Nấu nhanh nhất</option>
                <option value="oldest">Cũ nhất</option>
              </select>
            </div>
          </div>

          {recipesQuery.loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index} className="space-y-3 rounded-lg border p-3">
                  <Skeleton className="aspect-4/3 w-full rounded-md" />
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-5 w-4/5" />
                  <Skeleton className="h-4 w-full" />
                </div>
              ))}
            </div>
          ) : recipesQuery.error ? (
            <EmptyState
              title="Không thể tải công thức"
              description={recipesQuery.error}
              action={{ label: "Thử lại", onClick: recipesQuery.refetch }}
            />
          ) : recipes.length === 0 ? (
            <EmptyState
              title="Không tìm thấy công thức phù hợp"
              description="Hãy thử thay đổi từ khóa hoặc nới lỏng các tiêu chí lọc."
              action={
                hasActiveFilters
                  ? { label: "Xóa toàn bộ bộ lọc", onClick: handleResetFilters }
                  : undefined
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {recipes.map((recipe) => (
                  <Link
                    key={recipe._id}
                    to={`/recipes/${recipe._id}`}
                    className="block h-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <RecipeCard recipe={recipe} />
                  </Link>
                ))}
              </div>

              {totalPages > 1 && (
                <Pagination className="pt-2">
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        text="Trước"
                        aria-disabled={page <= 1}
                        className={
                          page <= 1
                            ? "pointer-events-none opacity-50"
                            : "cursor-pointer"
                        }
                        onClick={(event) => {
                          event.preventDefault();
                          if (page > 1) {
                            updateParams({ page: String(page - 1) }, false);
                          }
                        }}
                      />
                    </PaginationItem>

                    {pageNumbers.map((item, index) =>
                      item === "ellipsis" ? (
                        <PaginationItem key={`ellipsis-${index}`}>
                          <PaginationEllipsis />
                        </PaginationItem>
                      ) : (
                        <PaginationItem key={item}>
                          <PaginationLink
                            href="#"
                            isActive={item === page}
                            className="cursor-pointer"
                            onClick={(event) => {
                              event.preventDefault();
                              if (item !== page) {
                                updateParams({ page: String(item) }, false);
                              }
                            }}
                          >
                            {item}
                          </PaginationLink>
                        </PaginationItem>
                      ),
                    )}

                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        text="Sau"
                        aria-disabled={page >= totalPages}
                        className={
                          page >= totalPages
                            ? "pointer-events-none opacity-50"
                            : "cursor-pointer"
                        }
                        onClick={(event) => {
                          event.preventDefault();
                          if (page < totalPages) {
                            updateParams({ page: String(page + 1) }, false);
                          }
                        }}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}