import { Badge } from "@/components/ui/badge";
import type { RecipeSummary } from "@/api/recipe.api";
import { cn } from "cn";

interface DifficultyBadgeProps {
  difficulty: RecipeSummary["difficulty"];
  className?: string;
}

const difficultyStyles: Record<RecipeSummary["difficulty"], string> = {
  Dễ: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
  "Trung bình":
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300",
  Khó: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
};

export function DifficultyBadge({ difficulty, className }: DifficultyBadgeProps) {
  return (
    <Badge className={cn(difficultyStyles[difficulty], className)}>
      {difficulty}
    </Badge>
  );
}
