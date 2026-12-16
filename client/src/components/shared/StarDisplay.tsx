import { RiStarFill, RiStarLine } from "@remixicon/react";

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

  return (
    <div
      role="img"
      className={`inline-flex items-center gap-1.5 ${className ?? ""}`}
    >
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => {
          const fillPercentage = Math.min(
            100,
            Math.max(0, (safeRating - index) * 100),
          );

          return (
            <span key={index} className="relative size-4">
              <RiStarLine className="absolute inset-0 text-muted-foreground/40" size={16} />
              <span
                className="absolute overflow-hidden text-amber-500"
                style={{ width: `${fillPercentage}%` }}
              >
                <RiStarFill size={16} />
              </span>
            </span>
          );
        })}
      </span>
      {reviewCount !== undefined && (
        <span className="text-muted-foreground">({reviewCount})</span>
      )}
    </div>
  );
}
