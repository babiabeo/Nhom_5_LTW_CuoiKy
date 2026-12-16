import { Badge } from "@/components/ui/badge";
import type { RecipeSummary } from "@/api/recipe.api";
import { cn } from "cn";

interface DifficultyBadgeProps {
  difficulty: RecipeSummary["difficulty"];
  className?: string;
}

const difficultyStyles: Record<RecipeSummary["difficulty"], string> = {
  Dễ: "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200",
  "Trung bình":
    "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200",
  Khó: "bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200",
};

export function DifficultyBadge({ difficulty, className }: DifficultyBadgeProps) {
  return (
    <Badge className={cn(difficultyStyles[difficulty], className)}>
      {difficulty}
    </Badge>
  );
}
