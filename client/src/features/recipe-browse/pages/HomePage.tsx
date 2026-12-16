import { Link } from "react-router";
import {
  RiArrowRightLine,
  RiRestaurant2Line,
  RiFireLine,
  RiSparkling2Line,
} from "@remixicon/react";
import { RECIPES_API, type RecipeSummary } from "@/api/recipe.api";
import { EmptyState } from "@/components/shared/EmptyState";
import { RecipeCard } from "@/components/shared/RecipeCard";
import { Button } from "@/components/ui/button";
import { useFetch } from "@/hooks/useFetch";
import { RecipeGridSkeleton } from "@/components/shared/RecipeGridSekeleton";

interface RecipeSectionProps {
  title: string;
  description: string;
  recipes: RecipeSummary[];
  loading: boolean;
  error: string | null;
  viewAllTo: string;
  onRetry: () => void;
  icon: "featured" | "newest";
}

function RecipeSection({
  title,
  description,
  recipes,
  loading,
  error,
  viewAllTo,
  onRetry,
  icon,
}: RecipeSectionProps) {
  const Icon = icon === "featured" ? RiFireLine : RiSparkling2Line;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h2 className="inline-flex items-center gap-2 font-heading text-xl font-bold sm:text-2xl md:text-3xl">
            <Icon className="size-5 text-primary" aria-hidden="true" />
            {title}
          </h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <Button
          variant="ghost"
          nativeButton={false}
          render={<Link to={viewAllTo} />}
        >
          Xem tất cả
          <RiArrowRightLine data-icon="inline-end" />
        </Button>
      </div>

      {loading ? (
        <RecipeGridSkeleton />
      ) : error ? (
        <EmptyState
          title="Không thể tải danh sách món ăn"
          description={error}
          action={{ label: "Thử lại", onClick: onRetry }}
        />
      ) : recipes.length === 0 ? (
        <EmptyState
          title="Chưa có công thức nào"
          description="Hãy quay lại sau hoặc khám phá danh sách công thức khác."
        />
      ) : (
        <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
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
      )}
    </section>
  );
}

export function HomePage() {
  const featured = useFetch(
    (signal) => RECIPES_API.getAll({ sort: "rating", limit: 4 }, signal),
    [],
  );

  const newest = useFetch(
    (signal) => RECIPES_API.getAll({ sort: "newest", limit: 4 }, signal),
    [],
  );

  const featuredRecipe = featured.data?.recipes[0];

  return (
    <section className="flex flex-col gap-[clamp(3.5rem,5vw,4.5rem)]">
      <section className="relative grid min-h-[clamp(26rem,55vw,39rem)] grid-cols-[minmax(0,0.82fr)_minmax(18rem,1.18fr)] items-stretch overflow-hidden rounded-[2rem] border border-[color-mix(in_oklch,var(--anchor)_20%,var(--border))] bg-anchor text-anchor-foreground max-[760px]:min-h-0 max-[760px]:grid-cols-1 max-[760px]:gap-4 max-[760px]:rounded-3xl max-[760px]:p-[clamp(1.5rem,6vw,2.5rem)]">
        <div className="relative z-10 -mr-14 flex max-w-[42rem] flex-col justify-center gap-6 rounded-r-[2rem] bg-anchor py-[clamp(2rem,4vw,4rem)] pr-[clamp(1.5rem,4vw,4rem)] pl-[clamp(2rem,6vw,5.5rem)] max-[760px]:mr-0 max-[760px]:max-w-none max-[760px]:rounded-none max-[760px]:bg-transparent max-[760px]:p-0 max-[760px]:gap-4">
          <div className="space-y-5">
            <h1 className="max-w-[12ch] font-heading text-[clamp(2.5rem,5vw,5.7rem)] leading-[0.99] font-bold max-[760px]:max-w-none">
              Mỗi bữa ăn, một câu chuyện.
            </h1>
            <p className="max-w-xl text-sm leading-7 text-anchor-foreground/75 sm:text-base lg:text-lg">
              Tìm công thức hợp khẩu vị, tận dụng nguyên liệu sẵn có và lưu lại
              những món cả nhà muốn thưởng thức thêm lần nữa.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              size="lg"
              className="bg-anchor-foreground text-anchor hover:bg-anchor-foreground/90"
              nativeButton={false}
              render={<Link to="/recipes" />}
            >
              Khám phá công thức
              <RiArrowRightLine data-icon="inline-end" />
            </Button>
          </div>
        </div>

        <div
          className="relative z-[1] flex min-h-[23rem] items-center justify-center max-[760px]:min-h-[19rem]"
          aria-label="Gợi ý món ăn hôm nay"
        >
          <div className="absolute inset-0 overflow-hidden rounded-r-[2rem] bg-[color-mix(in_oklch,var(--anchor)_55%,var(--card))] max-[760px]:relative max-[760px]:inset-auto max-[760px]:aspect-square max-[760px]:w-[min(70vw,20rem)] max-[760px]:rounded-full max-[760px]:border-[0.7rem] max-[760px]:border-[color-mix(in_oklch,var(--anchor-foreground)_20%,var(--anchor))]">
            {featuredRecipe?.imageUrl ? (
              <img
                src={featuredRecipe.imageUrl}
                alt={featuredRecipe.title}
                className="size-full object-cover"
              />
            ) : (
              <RiRestaurant2Line
                className="absolute top-1/2 left-1/2 size-[22%] -translate-x-1/2 -translate-y-1/2 text-anchor-foreground/70"
                aria-hidden="true"
              />
            )}
          </div>
          <div className="absolute right-4 bottom-4 z-10 max-w-60 rounded-xl border border-border bg-card p-4 text-card-foreground max-[760px]:right-0 max-[760px]:bottom-2">
            <p className="m-0 text-xs font-medium text-muted-foreground">
              Gợi ý hôm nay
            </p>
            <p className="mt-1 font-heading text-base font-bold">
              {featuredRecipe?.title ?? "Khám phá món mới"}
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-12">
        <RecipeSection
          icon="featured"
          title="Món nổi bật"
          description="Những công thức được cộng đồng đánh giá cao nhất."
          recipes={featured.data?.recipes ?? []}
          loading={featured.loading}
          error={featured.error}
          viewAllTo="/recipes?sort=rating"
          onRetry={featured.refetch}
        />

        <RecipeSection
          icon="newest"
          title="Món mới cập nhật"
          description="Các công thức vừa được chia sẻ gần đây."
          recipes={newest.data?.recipes ?? []}
          loading={newest.loading}
          error={newest.error}
          viewAllTo="/recipes?sort=newest"
          onRetry={newest.refetch}
        />
      </section>
    </section>
  );
}
