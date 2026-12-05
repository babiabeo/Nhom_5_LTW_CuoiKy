import { Link } from "react-router";
import { ArrowRightIcon, ChefHatIcon, FlameIcon, SearchIcon, SparklesIcon } from "lucide-react";
import { RECIPES_API, type RecipeSummary } from "@/api/recipe.api";
import { EmptyState } from "@/components/shared/EmptyState";
import { RecipeCard } from "@/components/shared/RecipeCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useFetch } from "@/hooks/useFetch";

function RecipeGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="space-y-3 rounded-lg border p-3">
          <Skeleton className="aspect-4/3 w-full rounded-md" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="h-4 w-full" />
        </div>
      ))}
    </div>
  );
}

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
  const Icon = icon === "featured" ? FlameIcon : SparklesIcon;

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h2 className="inline-flex items-center gap-2 font-heading text-xl font-bold">
            <Icon className="size-5 text-primary" aria-hidden="true" />
            {title}
          </h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link to={viewAllTo} />}
        >
          Xem tất cả
          <ArrowRightIcon data-icon="inline-end" />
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
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
    <main className="mx-auto w-full max-w-6xl space-y-12 px-4 py-8">
      <section className="rounded-xl border bg-muted/40 p-6 sm:p-10">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <ChefHatIcon className="size-3.5" aria-hidden="true" />
            Khám phá ẩm thực mỗi ngày
          </div>
          <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            Hôm nay nấu món gì ngon?
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Tìm kiếm hàng loạt công thức được đánh giá cao hoặc nhập nguyên liệu
            có sẵn trong tủ lạnh để nhận gợi ý món ăn phù hợp ngay lập tức.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              size="lg"
              nativeButton={false}
              render={<Link to="/recipes" />}
            >
              Khám phá công thức
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              nativeButton={false}
              render={<Link to="/search" />}
            >
              <SearchIcon data-icon="inline-start" />
              Tìm theo nguyên liệu
            </Button>
          </div>
        </div>
      </section>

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
    </main>
  );
}