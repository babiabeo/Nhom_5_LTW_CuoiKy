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
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300",
  },
  approved: {
    label: "Đã duyệt",
    className:
      "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
  },
  rejected: {
    label: "Từ chối",
    className: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const content = statusContent[status];

  return (
    <Badge className={cn(content.className, className)}>{content.label}</Badge>
  );
}
