import { Link } from "react-router";
import {
  RiArrowRightLine,
  RiRestaurant2Line,
  RiFireLine,
  RiSearchLine,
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
          <h2 className="inline-flex items-center gap-2 font-heading text-xl font-bold">
            <Icon className="size-5 text-primary" aria-hidden="true" />
            {title}
          </h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <Button
          variant="secondary"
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
    (signal) => RECIPES_API.getAll({ sort: "rating", limit: 6 }, signal),
    [],
  );

  const newest = useFetch(
    (signal) => RECIPES_API.getAll({ sort: "newest", limit: 6 }, signal),
    [],
  );

  return (
    <section className="flex flex-col gap-[clamp(3rem,5vw,4.5rem)]">
      <section className="relative grid min-h-[clamp(26rem,55vw,39rem)] grid-cols-[minmax(0,1.05fr)_minmax(18rem,0.95fr)] items-center gap-[clamp(2rem,5vw,5rem)] overflow-hidden rounded-[2rem] border border-[color-mix(in_oklch,var(--primary)_12%,var(--border))] bg-[image:radial-gradient(ellipse_at_78%_50%,color-mix(in_oklch,var(--accent)_45%,transparent),transparent_46%),linear-gradient(120deg,var(--card)_10%,color-mix(in_oklch,var(--background)_76%,var(--accent))_100%)] p-[clamp(2rem,6vw,5.5rem)] before:absolute before:top-[-18rem] before:right-[-9rem] before:z-0 before:size-[43rem] before:rounded-full before:border before:border-[color-mix(in_oklch,var(--primary)_15%,transparent)] before:content-[''] after:absolute after:top-[-13rem] after:right-[-4rem] after:z-0 after:size-[33rem] after:rounded-full after:border after:border-[color-mix(in_oklch,var(--primary)_15%,transparent)] after:content-[''] max-[760px]:min-h-0 max-[760px]:grid-cols-1 max-[760px]:gap-4 max-[760px]:rounded-3xl max-[760px]:p-[clamp(1.5rem,6vw,2.5rem)]">
        <div className="relative z-1 max-w-[42rem] space-y-6">
          <div className="space-y-5">
            <h1 className="max-w-[12ch] text-[clamp(3rem,6vw,5.7rem)] leading-[0.99] font-extrabold tracking-[-0.07em]">
              Mỗi bữa ăn, <span className="text-primary">một câu chuyện.</span>
            </h1>
            <p className="max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
              Tìm công thức hợp khẩu vị, tận dụng nguyên liệu sẵn có và lưu lại
              những món cả nhà muốn thưởng thức thêm lần nữa.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              size="lg"
              nativeButton={false}
              render={<Link to="/recipes" />}
            >
              Khám phá công thức
              <RiArrowRightLine data-icon="inline-end" />
            </Button>
            <Button
              size="lg"
              variant="secondary"
              nativeButton={false}
              render={<Link to="/search" />}
            >
              <RiSearchLine data-icon="inline-start" />
              Tra cứu công thức
            </Button>
          </div>
        </div>

        <div className="relative z-[1] flex min-h-[23rem] items-center justify-center max-[760px]:min-h-[19rem]" aria-label="Gợi ý món ăn hôm nay">
          <div className="relative flex aspect-square w-[min(100%,28rem)] rotate-[5deg] items-center justify-center overflow-hidden rounded-full border-[0.7rem] border-[color-mix(in_oklch,var(--card)_80%,transparent)] bg-[image:radial-gradient(circle_at_50%_50%,color-mix(in_oklch,var(--accent)_64%,var(--card))_0_37%,transparent_38%),radial-gradient(circle_at_49%_45%,color-mix(in_oklch,var(--primary)_24%,var(--card))_0_52%,transparent_53%),linear-gradient(145deg,color-mix(in_oklch,var(--accent)_56%,var(--card)),color-mix(in_oklch,var(--primary)_23%,var(--card)))] max-[760px]:w-[min(70vw,20rem)]">
            {featured.data?.recipes[0]?.imageUrl ? (
              <img
                src={featured.data.recipes[0].imageUrl}
                alt={featured.data.recipes[0].title}
                className="size-full scale-[1.08] rotate-[-5deg] object-cover"
              />
            ) : (
              <RiRestaurant2Line
                className="size-[22%] text-[color-mix(in_oklch,var(--primary)_85%,var(--foreground))] opacity-75"
                aria-hidden="true"
              />
            )}
          </div>
          <div className="absolute right-[-0.5rem] bottom-6 max-w-60 rounded-[1.1rem] border border-[color-mix(in_oklch,var(--card)_70%,transparent)] bg-[color-mix(in_oklch,var(--card)_86%,transparent)] p-4 backdrop-blur-[14px] max-[760px]:right-0 max-[760px]:bottom-2">
            <p className="m-0 text-[0.68rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">Gợi ý hôm nay</p>
            <p className="mt-1 font-heading text-base font-bold">
              {featured.data?.recipes[0]?.title ?? "Khám phá món mới"}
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
