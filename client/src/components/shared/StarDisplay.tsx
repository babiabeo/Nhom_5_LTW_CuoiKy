import { StarIcon } from "lucide-react";

interface StarDisplayProps {
  rating: number;
  reviewCount?: number;
  className?: string;
}

export function StarDisplay({
  rating,
  reviewCount,
  className,
}: StarDisplayProps) {
  const safeRating = Number.isFinite(rating)
    ? Math.min(5, Math.max(0, rating))
    : 0;
  const ratingLabel = safeRating.toFixed(1);

  return (
    <div
      role="img"
      className={`inline-flex items-center gap-1.5 ${className ?? ""}`}
      aria-label={`Đánh giá ${ratingLabel} trên 5${reviewCount === undefined ? "" : `, ${reviewCount} lượt đánh giá`}`}
    >
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => {
          const fillPercentage = Math.min(
            100,
            Math.max(0, (safeRating - index) * 100),
          );

          return (
            <span key={index} className="relative size-3.5">
              <StarIcon className="absolute inset-0 size-3.5 text-muted-foreground/40" />
              <span
                className="absolute inset-y-0 left-0 overflow-hidden text-amber-500"
                style={{ width: `${fillPercentage}%` }}
              >
                <StarIcon className="size-3.5 min-w-3.5 fill-current" />
              </span>
            </span>
          );
        })}
      </span>
      <span className="font-medium tabular-nums">{ratingLabel}</span>
      {reviewCount !== undefined && (
        <span className="text-muted-foreground">({reviewCount})</span>
      )}
    </div>
  );
}
