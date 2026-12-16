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
        "h-full border border-[color-mix(in_oklch,var(--border)_76%,transparent)] pt-0 transition-[border-color] duration-300 hover:border-[color-mix(in_oklch,var(--primary)_30%,var(--border))] motion-reduce:transition-none",
        className,
      )}
      size="sm"
    >
      <div className="relative aspect-4/3 overflow-hidden">
        {recipe.imageUrl ? (
          <img
            src={recipe.imageUrl}
            alt={recipe.title}
            className="size-full object-cover overflow-hidden transition-transform duration-300 group-hover/card:scale-105"
          />
        ) : (
          <div
            className="flex size-full items-center justify-center text-muted-foreground"
            aria-hidden="true"
          >
            <RiRestaurantLine />
          </div>
        )}
      </div>

      <CardHeader className="gap-2">
        <div className="space-y-2">
          <CardTitle className="line-clamp-1 text-xl font-bold">
            {recipe.title}
          </CardTitle>
          <div className="flex flex-wrap items-center gap-1 text-muted-foreground">
            {showStatus && <StatusBadge status={recipe.status} />}
            <DifficultyBadge difficulty={recipe.difficulty} />
            <Badge variant="secondary">{recipe.cookingTime} phút</Badge>
            <Badge variant="secondary">{recipe.category.name}</Badge>
          </div>
          <StarDisplay
            className="text-muted-foreground"
            rating={recipe.averageRating}
            reviewCount={recipe.reviewCount}
          />
        </div>
      </CardHeader>

      {recipe.description && (
        <CardContent>
          <CardDescription className="line-clamp-2">
            {recipe.description}
          </CardDescription>
        </CardContent>
      )}

      {optionDeleteHandle && (
        <CardFooter>
          <div className="flex w-full items-center gap-2">
            <Button
              variant="secondary"
              className="flex-1"
              nativeButton={false}
              render={<Link to={`/recipes/${recipe._id}/edit`} />}
            >
              <RiPencilLine />
              Chỉnh sửa
            </Button>

            <AlertDialog>
              <AlertDialogTrigger
                render={
                  <Button
                    variant="destructive"
                    disabled={optionDeleteHandle.deletingId === recipe._id}
                  />
                }
              >
                <RiDeleteBinLine />
                Xóa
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
    </Card>
  );
}
