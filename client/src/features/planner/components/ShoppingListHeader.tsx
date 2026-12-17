import { RiCheckLine } from "@remixicon/react";
import { Button } from "@/components/ui/button";
import { DAY_KEYS, DAY_LABELS, type DayKey } from "../mealPlanSlice";

interface ShoppingListHeaderProps {
  selectedDays: DayKey[];
  itemCount: number;
  recipeCount: number;
  checkedCount: number;
  onToggleDay: (day: DayKey) => void;
  onSelectAll: () => void;
  onClear: () => void;
}

function ShoppingListHeader({
  selectedDays,
  itemCount,
  recipeCount,
  checkedCount,
  onToggleDay,
  onSelectAll,
  onClear,
}: ShoppingListHeaderProps) {
  const progress = itemCount === 0 ? 0 : (checkedCount / itemCount) * 100;
  const title =
    selectedDays.length === DAY_KEYS.length
      ? "Đi chợ cho cả tuần"
      : `Đi chợ cho ${selectedDays.length} ngày`;

  return (
    <header className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-sm transition-colors duration-150 motion-reduce:transition-none md:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h2 className="font-heading text-2xl font-bold text-foreground">
            {title}
          </h2>
          <p className="text-sm text-muted-foreground">
            {itemCount} nguyên liệu · {recipeCount} món · {selectedDays.length}{" "}
            ngày
          </p>
        </div>
        <p
          className="shrink-0 text-sm font-semibold tabular-nums text-foreground"
          aria-live="polite"
        >
          Đã mua {checkedCount}/{itemCount}
        </p>
      </div>
      <div
        role="progressbar"
        aria-label="Tiến độ mua nguyên liệu"
        aria-valuemin={0}
        aria-valuemax={Math.max(itemCount, 1)}
        aria-valuenow={checkedCount}
        aria-valuetext={`${checkedCount} trên ${itemCount} nguyên liệu đã mua`}
        className="h-3 overflow-hidden rounded-full border border-foreground bg-secondary"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-150 motion-reduce:transition-none"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="space-y-2 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-foreground">
            Ngày đi chợ
          </h3>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              className="text-sm!"
              onClick={onSelectAll}
            >
              Cả tuần
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="text-sm!"
              onClick={onClear}
            >
              Bỏ chọn
            </Button>
          </div>
        </div>
        <div
          className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible"
          aria-label="Chọn ngày đi chợ"
        >
          {DAY_KEYS.map((day) => {
            const isSelected = selectedDays.includes(day);
            return (
              <button
                key={day}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onToggleDay(day)}
                className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm font-medium transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                  isSelected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-foreground bg-muted text-foreground"
                }`}
              >
                {isSelected && <RiCheckLine aria-hidden="true" />}
                {DAY_LABELS[day]}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}

export { ShoppingListHeader };
