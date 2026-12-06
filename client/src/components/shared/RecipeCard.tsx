import type { RecipeSummary } from "@/api/recipe.api";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { cn } from "cn";
import { Clock3Icon, UtensilsIcon } from "lucide-react";
import { DifficultyBadge } from "./DifficultyBadge";
import { StarDisplay } from "./StarDisplay";

interface RecipeCardProps {
  recipe: RecipeSummary;
  className?: string;
  showStatus?: boolean;
}

export function RecipeCard({
  recipe,
  className,
  showStatus = false,
}: RecipeCardProps) {
  return (
    <Card className={cn("h-full pt-0", className)}>
      <div className="relative aspect-4/3 overflow-hidden bg-muted">
        {recipe.imageUrl ? (
          <img
            src={recipe.imageUrl}
            alt={recipe.title}
            className="size-full object-cover transition-transform duration-300 group-hover/card:scale-105"
          />
        ) : (
          <div
            className="flex size-full items-center justify-center text-muted-foreground"
            aria-hidden="true"
          >
            <UtensilsIcon className="size-10" />
          </div>
        )}
      </div>

      <CardHeader className="gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <DifficultyBadge difficulty={recipe.difficulty} />
          {showStatus && <StatusBadge status={recipe.status} />}
        </div>
        <CardTitle className="line-clamp-2 text-base">{recipe.title}</CardTitle>
        <CardDescription className="line-clamp-2">
          {recipe.description}
        </CardDescription>
      </CardHeader>

      <CardContent className="mt-auto space-y-3">
        <div className="flex items-center justify-between gap-2 text-muted-foreground">
          <span className="inline-flex min-w-0 items-center gap-1 truncate">
            <UtensilsIcon className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{recipe.category.name}</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1">
            <Clock3Icon className="size-3.5" aria-hidden="true" />
            {recipe.cookingTime} phút
          </span>
        </div>
        <StarDisplay
          rating={recipe.averageRating}
          reviewCount={recipe.reviewCount}
        />
      </CardContent>
    </Card>
  );
}
