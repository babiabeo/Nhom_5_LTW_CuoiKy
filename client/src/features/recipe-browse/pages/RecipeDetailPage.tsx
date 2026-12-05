import { useMemo } from "react";
import { Link, useParams } from "react-router";
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  ChefHatIcon,
  Clock3Icon,
  UserIcon,
  UtensilsIcon,
  XCircleIcon,
} from "lucide-react";
import { RECIPES_API } from "@/api/recipe.api";
import { DifficultyBadge } from "@/components/shared/DifficultyBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { StarDisplay } from "@/components/shared/StarDisplay";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { AddToMealPlanButton } from "@/components/slots/AddToMealPlanButton";
import { FavoriteButton } from "@/components/slots/FavoriteButton";
import { ReviewSection } from "@/components/slots/ReviewSection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useFetch } from "@/hooks/useFetch";
import { ServingsScaler } from "../components/ServingsScaler";

export function RecipeDetailPage() {
  const { recipeId = "" } = useParams();

  const { data: recipe, loading, error, refetch } = useFetch(
    (signal) => RECIPES_API.getById(recipeId, signal),
    [recipeId],
    { enabled: Boolean(recipeId) },
  );

  const sortedSteps = useMemo(() => {
    if (!recipe?.steps) return [];
    return [...recipe.steps].sort((a, b) => a.stepNumber - b.stepNumber);
  }, [recipe]);

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="aspect-video w-full rounded-xl" />
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-24 w-full" />
      </main>
    );
  }

  if (error || !recipe) {
    return (
      <main className="mx-auto w-full max-w-5xl space-y-4 px-4 py-8">
        <Button
          variant="ghost"
          nativeButton={false}
          render={<Link to="/recipes" />}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          Quay lại danh sách
        </Button>
        <EmptyState
          title="Không tìm thấy công thức"
          description={error || "Công thức có thể đã bị xóa hoặc không tồn tại."}
          action={{ label: "Thử lại", onClick: refetch }}
        />
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl space-y-8 px-4 py-8">
      <div>
        <Button
          variant="ghost"
          nativeButton={false}
          render={<Link to="/recipes" />}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          Quay lại danh sách công thức
        </Button>
      </div>

      {recipe.status !== "approved" && (
        <div
          role="status"
          className={
            recipe.status === "pending"
              ? "flex flex-wrap items-center justify-between gap-3 rounded-lg border border-yellow-300 bg-yellow-50 px-4 py-3 text-sm text-yellow-900 dark:border-yellow-800 dark:bg-yellow-950/40 dark:text-yellow-200"
              : "flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200"
          }
        >
          <div className="flex items-center gap-2.5">
            {recipe.status === "pending" ? (
              <AlertTriangleIcon className="size-4 shrink-0" aria-hidden="true" />
            ) : (
              <XCircleIcon className="size-4 shrink-0" aria-hidden="true" />
            )}
            <span>
              {recipe.status === "pending"
                ? "Công thức này đang chờ quản trị viên phê duyệt và chưa hiển thị công khai."
                : "Công thức này đã bị từ chối phê duyệt."}
            </span>
          </div>
          <StatusBadge status={recipe.status} />
        </div>
      )}

      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="overflow-hidden rounded-xl border bg-muted aspect-4/3">
          {recipe.imageUrl ? (
            <img
              src={recipe.imageUrl}
              alt={recipe.title}
              className="size-full object-cover"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-muted-foreground">
              <UtensilsIcon className="size-12" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">{recipe.category.name}</Badge>
              <DifficultyBadge difficulty={recipe.difficulty} />
              {recipe.status !== "approved" && (
                <StatusBadge status={recipe.status} />
              )}
            </div>

            <h1 className="font-heading text-2xl font-bold sm:text-3xl">
              {recipe.title}
            </h1>

            {recipe.description && (
              <p className="text-sm leading-relaxed text-muted-foreground">
                {recipe.description}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Clock3Icon className="size-4" aria-hidden="true" />
                {recipe.cookingTime} phút
              </span>
              <Link
                to={`/users/${recipe.author._id}`}
                className="inline-flex items-center gap-1.5 hover:text-foreground hover:underline"
              >
                <UserIcon className="size-4" aria-hidden="true" />
                {recipe.author.name}
              </Link>
            </div>

            <StarDisplay
              rating={recipe.averageRating}
              reviewCount={recipe.reviewCount}
              className="text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <Button
              size="lg"
              nativeButton={false}
              render={<Link to={`/recipes/${recipe._id}/cook`} />}
            >
              <ChefHatIcon data-icon="inline-start" />
              Bắt đầu nấu
            </Button>
            <FavoriteButton recipeId={recipe._id} />
            <AddToMealPlanButton
              recipe={{ _id: recipe._id, title: recipe.title }}
            />
          </div>
        </div>
      </section>

      <Separator />

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.4fr]">
        <ServingsScaler key={recipe._id} ingredients={recipe.ingredients} />

        <Card>
          <CardHeader className="border-b">
            <CardTitle className="text-base">Các bước thực hiện</CardTitle>
          </CardHeader>
          <CardContent>
            {sortedSteps.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Chưa có hướng dẫn các bước nấu.
              </p>
            ) : (
              <ol className="space-y-4">
                {sortedSteps.map((step) => (
                  <li key={step.stepNumber} className="flex gap-3">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                      {step.stepNumber}
                    </span>
                    <p className="pt-0.5 text-sm leading-relaxed">
                      {step.instruction}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </CardContent>
        </Card>
      </section>

      <Separator />

      <section>
        <ReviewSection
          recipeId={recipe._id}
          authorId={recipe.author._id}
          onChanged={refetch}
        />
      </section>
    </main>
  );
}