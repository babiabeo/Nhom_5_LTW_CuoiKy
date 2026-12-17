import {
  RiCalendarCheckLine,
  RiCalendarLine,
  RiCheckboxCircleLine,
  RiRestaurantLine,
} from "@remixicon/react";
import { EmptyState } from "@/components/shared/EmptyState";
import type { DayKey } from "../mealPlanSlice";

interface ShoppingListEmptyStateProps {
  hasRecipes: boolean;
  hasSelectedRecipes: boolean;
  selectedDays: DayKey[];
  itemCount: number;
  checkedCount: number;
  onSelectAll: () => void;
  onShowMealPlan: () => void;
}

function ShoppingListEmptyState({
  hasRecipes,
  hasSelectedRecipes,
  selectedDays,
  itemCount,
  checkedCount,
  onSelectAll,
  onShowMealPlan,
}: ShoppingListEmptyStateProps) {
  const className =
    "border-border bg-card shadow-sm [&_[data-slot=button]]:text-sm!";

  if (!hasRecipes) {
    return (
      <EmptyState
        title="Tuần này chưa có món nào"
        description="Thêm món vào thực đơn tuần để Cookit gom nguyên liệu cho bạn."
        icon={RiRestaurantLine}
        action={{ label: "Xem thực đơn", onClick: onShowMealPlan }}
        className={className}
      />
    );
  }

  if (selectedDays.length === 0) {
    return (
      <EmptyState
        title="Chưa chọn ngày đi chợ"
        description="Chọn một ngày hoặc xem nguyên liệu cho cả tuần."
        icon={RiCalendarLine}
        action={{ label: "Cả tuần", onClick: onSelectAll }}
        className={className}
      />
    );
  }

  if (!hasSelectedRecipes) {
    return (
      <EmptyState
        title="Những ngày này chưa có món"
        description="Chọn ngày khác hoặc thêm món vào thực đơn trước khi đi chợ."
        icon={RiCalendarCheckLine}
        action={{ label: "Xem thực đơn", onClick: onShowMealPlan }}
        className={className}
      />
    );
  }

  if (itemCount > 0 && checkedCount === itemCount) {
    return (
      <EmptyState
        title="Tuyệt vời, bạn đã mua đủ nguyên liệu!"
        description="Danh sách vẫn ở bên dưới để bạn có thể xem lại hoặc bỏ đánh dấu."
        icon={RiCheckboxCircleLine}
        action={{ label: "Xem thực đơn", onClick: onShowMealPlan }}
        className={className}
      />
    );
  }

  if (itemCount === 0) {
    return (
      <EmptyState
        title="Các món chưa có nguyên liệu"
        description="Bạn vẫn có thể xem thông tin từng món trong tab Theo từng món."
        icon={RiRestaurantLine}
        action={{ label: "Xem thực đơn", onClick: onShowMealPlan }}
        className={className}
      />
    );
  }

  return null;
}

export { ShoppingListEmptyState };
