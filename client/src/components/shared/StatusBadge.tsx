import type { RecipeSummary } from "@/api/recipe.api";
import { Badge } from "@/components/ui/badge";
import { cn } from "cn";

interface StatusBadgeProps {
  status: RecipeSummary["status"];
  className?: string;
}

const statusContent: Record<
  RecipeSummary["status"],
  { label: string; className: string }
> = {
  pending: {
    label: "Chờ duyệt",
    className:
      "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200",
  },
  approved: {
    label: "Đã duyệt",
    className:
      "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200",
  },
  rejected: {
    label: "Từ chối",
    className: "bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200",
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const content = statusContent[status];

  return (
    <Badge className={cn(content.className, className)}>{content.label}</Badge>
  );
}
