import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { RiFilterOffLine, RiSearchLine } from "@remixicon/react";
import { CATEGORIES_API } from "@/api/category.api";
import { RECIPES_API, type RecipeSummary } from "@/api/recipe.api";
import { EmptyState } from "@/components/shared/EmptyState";
import { RecipeCard } from "@/components/shared/RecipeCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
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
import { useDebounce } from "@/hooks/useDebounce";
import { FavoriteButton } from "@/components/slots/FavoriteButton";

type Difficulty = RecipeSummary["difficulty"];
type SortOption = "newest" | "oldest" | "rating" | "quickest";

const DIFFICULTIES: Difficulty[] = ["Dễ", "Trung bình", "Khó"];
const VALID_SORTS: SortOption[] = ["newest", "oldest", "rating", "quickest"];
const PAGE_LIMIT = 12;

function parsePage(raw: string | null): number {
  const num = Number(raw);
  return Number.isInteger(num) && num >= 1 ? num : 1;
}

function parsePositiveNumber(raw: string | null): number | undefined {
  if (!raw) return undefined;
  const num = Number(raw);
  return Number.isFinite(num) && num > 0 ? num : undefined;
}

function getPageNumbers(
  current: number,
  total: number,
): Array<number | "ellipsis"> {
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
          categories: selectedCategories.length
            ? selectedCategories
            : undefined,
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
    <section className="space-y-6">
      <div className="space-y-1 border-b border-border pb-5">
        <h1 className="font-heading text-2xl font-bold sm:text-3xl md:text-4xl">
          Danh sách công thức
        </h1>
        <p className="text-sm text-muted-foreground">
          {pagination
            ? `Tìm thấy ${pagination.total} công thức`
            : "Khám phá và lọc công thức theo nhu cầu của bạn"}
        </p>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="lg:w-65 lg:shrink-0 lg:self-start lg:sticky lg:top-16 lg:overflow-y-auto">
          <Card className="sticky top-6">
            <CardHeader className="flex flex-row items-center justify-between ">
              <CardTitle>Bộ lọc</CardTitle>
              {hasActiveFilters && (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={handleResetFilters}
                >
                  <RiFilterOffLine data-icon="inline-start" />
                  Xóa lọc
                </Button>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <span className="font-medium max-sm:text-xs">Danh mục</span>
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
                  <div className="min-h-24 space-y-2 pr-1 pt-2">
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
                          <span className="truncate max-sm:text-xs">
                            {category.name}
                          </span>
                        </Label>
                      );
                    })}
                  </div>
                )}
              </div>

              <Separator />

              <div>
                <span className="font-medium max-sm:text-xs">Độ khó</span>
                <div className="space-y-2 pt-2">
                  {DIFFICULTIES.map((level) => {
                    const checked = selectedDifficulties.includes(level);
                    return (
                      <Label key={level} className="cursor-pointer font-normal">
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() => toggleDifficulty(level)}
                        />
                        <span className="max-sm:text-xs">{level}</span>
                      </Label>
                    );
                  })}
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="filter-max-time" className="max-sm:text-xs">
                  Thời gian tối đa
                </Label>
                <NativeSelect
                  id="filter-max-time"
                  className="w-full"
                  size="sm"
                  value={maxTimeParam}
                  onChange={(event) =>
                    updateParams({ maxTime: event.target.value || null })
                  }
                >
                  <NativeSelectOption value="">
                    Tất cả thời gian
                  </NativeSelectOption>
                  <NativeSelectOption value="15">
                    Tối đa 15 phút
                  </NativeSelectOption>
                  <NativeSelectOption value="30">
                    Tối đa 30 phút
                  </NativeSelectOption>
                  <NativeSelectOption value="45">
                    Tối đa 45 phút
                  </NativeSelectOption>
                  <NativeSelectOption value="60">
                    Tối đa 60 phút
                  </NativeSelectOption>
                  <NativeSelectOption value="120">
                    Tối đa 120 phút
                  </NativeSelectOption>
                </NativeSelect>
              </div>

              <div className="space-y-2">
                <Label className="max-sm:text-xs" htmlFor="filter-min-rating">
                  Đánh giá tối thiểu
                </Label>
                <NativeSelect
                  id="filter-min-rating"
                  className="w-full"
                  size="sm"
                  value={minRatingParam}
                  onChange={(event) =>
                    updateParams({ minRating: event.target.value || null })
                  }
                >
                  <NativeSelectOption value="">
                    Tất cả đánh giá
                  </NativeSelectOption>
                  <NativeSelectOption value="4.5">
                    Từ 4.5 sao trở lên
                  </NativeSelectOption>
                  <NativeSelectOption value="4">
                    Từ 4 sao trở lên
                  </NativeSelectOption>
                  <NativeSelectOption value="3">
                    Từ 3 sao trở lên
                  </NativeSelectOption>
                  <NativeSelectOption value="2">
                    Từ 2 sao trở lên
                  </NativeSelectOption>
                </NativeSelect>
              </div>
            </CardContent>
          </Card>
        </aside>

        <section className="flex-1 min-w-0 space-y-6">
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <InputGroup className="h-8 w-full min-w-0 sm:h-9 sm:flex-1">
                <InputGroupAddon>
                  <RiSearchLine
                    className="text-muted-foreground"
                    aria-hidden="true"
                  />
                </InputGroupAddon>
                <InputGroupInput
                  aria-label="Tìm theo tên món"
                  placeholder="Nhập tên món ăn..."
                  className="h-8 text-sm sm:h-9 sm:text-base"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                />
              </InputGroup>
              <NativeSelect
                id="sort-recipes"
                size="sm"
                className="h-8 w-full sm:w-fit [&>select]:text-xs sm:[&>select]:text-sm"
                value={sort}
                onChange={(event) => updateParams({ sort: event.target.value })}
              >
                <NativeSelectOption value="newest">Mới nhất</NativeSelectOption>
                <NativeSelectOption value="rating">
                  Đánh giá cao nhất
                </NativeSelectOption>
                <NativeSelectOption value="quickest">
                  Nấu nhanh nhất
                </NativeSelectOption>
                <NativeSelectOption value="oldest">Cũ nhất</NativeSelectOption>
              </NativeSelect>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 empty:hidden">
              {selectedCategories.length > 0 && (
                <Badge variant="secondary">
                  {selectedCategories.length} danh mục
                </Badge>
              )}
              {selectedDifficulties.map((level) => (
                <Badge key={level} variant="secondary">
                  {level}
                </Badge>
              ))}
              {maxTime && <Badge variant="secondary">≤ {maxTime} phút</Badge>}
              {minRating && (
                <Badge variant="secondary">≥ {minRating} sao</Badge>
              )}
            </div>
          </div>

          {recipesQuery.loading ? (
            <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index} className="space-y-3 rounded-lg p-3">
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
              <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                {recipes.map((recipe) => (
                  <div key={recipe._id} className="relative">
                    <Link
                      to={`/recipes/${recipe._id}`}
                      className="block h-full"
                    >
                      <RecipeCard recipe={recipe} />
                    </Link>
                    <FavoriteButton
                      recipeId={recipe._id}
                      className="absolute z-10 top-3 right-3"
                    />
                  </div>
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
    </section>
  );
}
