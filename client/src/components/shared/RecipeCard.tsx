import type { RecipeSummary } from "@/api/recipe.api";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { cn } from "cn";
import {
  RiDeleteBinLine,
  RiPencilLine,
  RiRestaurantLine,
} from "@remixicon/react";
import { DifficultyBadge } from "./DifficultyBadge";
import { StarDisplay } from "./StarDisplay";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Link } from "react-router";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../ui/alert-dialog";

const recipeBadgeClassName = "h-4 px-1 text-[10px] sm:h-5 sm:px-2 sm:text-xs";

interface RecipeCardProps {
  recipe: RecipeSummary;
  className?: string;
  showStatus?: boolean;
  optionDeleteHandle?: {
    deletingId: string | null;
    handleDelete: (id: string) => Promise<void>;
  };
}

export function RecipeCard({
  recipe,
  className,
  showStatus = false,
  optionDeleteHandle,
}: RecipeCardProps) {
  return (
    <Card
      className={cn(
        "h-auto flex-row-reverse gap-0 py-0 border border-[color-mix(in_oklch,var(--border)_76%,transparent)] transition-[border-color] duration-300 hover:border-[color-mix(in_oklch,var(--primary)_30%,var(--border))] motion-reduce:transition-none sm:h-full sm:flex-col sm:gap-(--card-spacing) sm:pb-(--card-spacing)",
        optionDeleteHandle && "min-h-[118px]",
        className,
      )}
      size="sm"
    >
      <div
        className={cn(
          "relative shrink-0 overflow-hidden w-30 sm:aspect-4/3 sm:w-full sm:-mt-4",
        )}
      >
        {recipe.imageUrl ? (
          <img
            src={recipe.imageUrl}
            alt={recipe.title}
            className="size-full object-cover md:rounded-r-none overflow-hidden transition-transform duration-300 group-hover/card:scale-105 sm:rounded-l-none sm:rounded-t-2xl"
          />
        ) : (
          <div
            className="flex size-full items-center justify-center rounded-l-xl md:rounded-l-2xl text-muted-foreground sm:rounded-l-none sm:rounded-t-2xl"
            aria-hidden="true"
          >
            <RiRestaurantLine />
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2 py-4 sm:py-0 sm:gap-4 justify-center sm:justify-start">
        <CardHeader className="min-w-0 gap-1 sm:gap-2">
          <div className="min-w-0 space-y-1.5 sm:space-y-2">
            <CardTitle className="line-clamp-1 text-[13px] leading-4 md:leading-8 font-bold sm:text-xl">
              {recipe.title}
            </CardTitle>
            <div className="flex flex-wrap items-center gap-1 text-muted-foreground">
              {showStatus && (
                <StatusBadge
                  status={recipe.status}
                  className={recipeBadgeClassName}
                />
              )}
              <DifficultyBadge
                difficulty={recipe.difficulty}
                className={recipeBadgeClassName}
              />
              <Badge variant="secondary" className={recipeBadgeClassName}>
                {recipe.cookingTime} phút
              </Badge>
              <Badge
                variant="secondary"
                className={cn("hidden sm:block", recipeBadgeClassName)}
              >
                {recipe.category.name}
              </Badge>
            </div>
            <StarDisplay
              className="text-xs leading-3 text-muted-foreground [&_span.relative]:size-3 [&_svg]:size-3 sm:text-sm sm:leading-4 sm:[&_span.relative]:size-4 sm:[&_svg]:size-4"
              rating={recipe.averageRating}
              reviewCount={recipe.reviewCount}
            />
          </div>
        </CardHeader>

        {recipe.description && (
          <CardContent>
            <CardDescription className="line-clamp-2 text-[10px] sm:text-xs">
              {recipe.description}
            </CardDescription>
          </CardContent>
        )}

        {optionDeleteHandle && (
          <CardFooter className="mt-auto">
            <div className="flex w-full items-center gap-2">
              <Button
                variant="secondary"
                size="xs"
                className="flex-1 sm:h-9 sm:px-3 sm:text-sm"
                nativeButton={false}
                render={<Link to={`/recipes/${recipe._id}/edit`} />}
              >
                <RiPencilLine />
                Sửa
              </Button>

              <AlertDialog>
                <AlertDialogTrigger
                  render={
                    <Button
                      variant="destructive"
                      size="xs"
                      className="flex-1 sm:h-9 sm:px-3 sm:text-sm"
                      disabled={optionDeleteHandle.deletingId === recipe._id}
                    />
                  }
                >
                  <RiDeleteBinLine />
                  <span>Xóa</span>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Xóa công thức</AlertDialogTitle>
                    <AlertDialogDescription>
                      Bạn có chắc muốn xóa "{recipe.title}"? Thao tác này không
                      thể hoàn tác.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Hủy</AlertDialogCancel>
                    <AlertDialogAction
                      variant="destructive"
                      onClick={() =>
                        void optionDeleteHandle.handleDelete(recipe._id)
                      }
                    >
                      Xác nhận xóa
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardFooter>
        )}
      </div>
    </Card>
  );
}
