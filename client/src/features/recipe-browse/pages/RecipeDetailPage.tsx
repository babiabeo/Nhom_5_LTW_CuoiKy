import { useMemo } from "react";
import { Link, useParams } from "react-router";
import {
  RiErrorWarningLine,
  RiArrowLeftLine,
  RiRestaurant2Line,
  RiTimeLine,
  RiUserLine,
  RiRestaurantLine,
  RiCloseCircleLine,
} from "@remixicon/react";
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
import { Skeleton } from "@/components/ui/skeleton";
import { useFetch } from "@/hooks/useFetch";
import { ServingsScaler } from "../components/ServingsScaler";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "cn";

export function RecipeDetailPage() {
  const { recipeId = "" } = useParams();
  const { user } = useAuth();

  const {
    data: recipe,
    loading,
    error,
    refetch,
  } = useFetch((signal) => RECIPES_API.getById(recipeId, signal), [recipeId], {
    enabled: Boolean(recipeId),
  });

  const sortedSteps = useMemo(() => {
    if (!recipe?.steps) return [];
    return [...recipe.steps].sort((a, b) => a.stepNumber - b.stepNumber);
  }, [recipe]);

  if (loading) {
    return (
      <section className="space-y-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="aspect-video w-full rounded-xl" />
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-24 w-full" />
      </section>
    );
  }

  if (error || !recipe) {
    return (
      <section className="space-y-6">
        <Button
          variant="ghost"
          className="w-fit self-start"
          nativeButton={false}
          render={<Link to="/recipes" />}
        >
          <RiArrowLeftLine data-icon="inline-start" />
          Quay lại danh sách
        </Button>
        <EmptyState
          title="Không tìm thấy công thức"
          description={
            error || "Công thức có thể đã bị xóa hoặc không tồn tại."
          }
          action={{ label: "Thử lại", onClick: refetch }}
        />
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <Button
        variant="ghost"
        className="w-fit self-start"
        nativeButton={false}
        render={<Link to="/recipes" />}
      >
        <RiArrowLeftLine data-icon="inline-start" />
        Quay lại danh sách
      </Button>

      {recipe.status !== "approved" && (
        <div
          role="status"
          className={cn(
            "flex flex-wrap items-center justify-between gap-3 rounded-full font-bold",
            recipe.status === "pending"
              ? "bg-yellow-300/50 px-4 py-3 text-sm text-yellow-900  dark:bg-yellow-900/40 dark:text-yellow-200"
              : "bg-red-300/50 px-4 py-3 text-sm text-red-900  dark:bg-red-900/40 dark:text-red-200",
          )}
        >
          <div className="flex items-center gap-2.5">
            {recipe.status === "pending" ? (
              <RiErrorWarningLine
                className="size-4 shrink-0"
                aria-hidden="true"
              />
            ) : (
              <RiCloseCircleLine
                className="size-4 shrink-0"
                aria-hidden="true"
              />
            )}
            <span>
              {recipe.status === "pending"
                ? "Công thức này đang chờ quản trị viên phê duyệt và chưa hiển thị công khai."
                : "Công thức này đã bị từ chối phê duyệt."}
            </span>
          </div>
        </div>
      )}

      <section className="grid min-w-0 grid-cols-1 gap-[clamp(1.25rem,3vw,2.5rem)] lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
        <div className="aspect-4/3 overflow-hidden rounded-3xl border border-border bg-muted max-[760px]:aspect-16/10 max-[760px]:rounded-2xl">
          {recipe.imageUrl ? (
            <img
              src={recipe.imageUrl}
              alt={recipe.title}
              className="size-full object-cover"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-muted-foreground">
              <RiRestaurantLine className="size-12" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-col justify-center gap-[clamp(1.25rem,2.5vw,2rem)]">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{recipe.category.name}</Badge>
              <DifficultyBadge difficulty={recipe.difficulty} />
              {recipe.status !== "approved" && (
                <StatusBadge status={recipe.status} />
              )}
            </div>

            <h1 className="max-w-[18ch] wrap-anywhere font-heading text-[clamp(2rem,4vw,3.75rem)] leading-[1.04] font-bold tracking-[-0.06em] max-[760px]:text-[clamp(1rem,7vw,3rem)]">
              {recipe.title}
            </h1>

            {recipe.description && (
              <p className="max-w-[62ch] text-xs sm:text-base leading-[1.8] text-muted-foreground">
                {recipe.description}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-[0.65rem] text-xs sm:text-sm text-muted-foreground">
              <span className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-border bg-card px-2 py-[5.2px] sm:px-3 sm:py-[0.45rem]">
                <RiTimeLine className="size-4" aria-hidden="true" />
                {recipe.cookingTime} phút
              </span>
              <Link
                to={`/users/${recipe.author._id}`}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-border bg-card px-2 py-[5.2px] sm:px-3 sm:py-[0.45rem] transition-colors duration-200 hover:bg-primary/10 hover:text-primary"
              >
                <RiUserLine className="size-4" aria-hidden="true" />
                {recipe.author.name}
              </Link>
            </div>

            <StarDisplay
              rating={recipe.averageRating}
              reviewCount={recipe.reviewCount}
              className="text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              size="lg"
              nativeButton={false}
              render={<Link to={`/recipes/${recipe._id}/cook`} />}
            >
              <RiRestaurant2Line data-icon="inline-start" />
              Bắt đầu nấu
            </Button>
            {user && (
              <>
                <AddToMealPlanButton
                  recipe={{ _id: recipe._id, title: recipe.title }}
                />
                <FavoriteButton recipeId={recipe._id} />
              </>
            )}
          </div>
        </div>
      </section>

      <section className="grid min-w-0 grid-cols-1 gap-[clamp(1.25rem,3vw,2.5rem)] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <ServingsScaler key={recipe._id} ingredients={recipe.ingredients} />

        <Card>
          <CardHeader className="">
            <CardTitle className="text-base">Các bước thực hiện</CardTitle>
          </CardHeader>
          <CardContent>
            {sortedSteps.length === 0 ? (
              <p className="text-xs sm:text-sm text-muted-foreground">
                Chưa có hướng dẫn các bước nấu.
              </p>
            ) : (
              <ol className="space-y-4">
                {sortedSteps.map((step) => (
                  <li key={step.stepNumber} className="flex flex-col sm:flex-row gap-3">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                      {step.stepNumber}
                    </span>
                    <p className="pt-0.5 text-xs sm:text-sm leading-relaxed">
                      {step.instruction}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </CardContent>
        </Card>
      </section>

      <ReviewSection
        user={user}
        recipeId={recipe._id}
        authorId={recipe.author._id}
        onChanged={refetch}
      />
    </section>
  );
}
