import { Link } from "react-router";
import {
  RiAddLine,
  RiArrowLeftRightLine,
  RiCloseLine,
} from "@remixicon/react";
import type { PlannedRecipe } from "@/api/user.api";
import { Button } from "@/components/ui/button";

interface MealSlotProps {
  recipe: PlannedRecipe | null;
  onChoose: () => void;
  onRemove: () => void;
}

function MealSlot({ recipe, onChoose, onRemove }: MealSlotProps) {
  if (!recipe) {
    return (
      <Button
        size="sm"
        variant="secondary"
        className="print:hidden"
        onClick={onChoose}
      >
        <RiAddLine />
        Chọn món
      </Button>
    );
  }

  return (
    <div className="flex w-fit items-center gap-2 py-1 pl-4 pr-1 rounded-xl bg-primary text-primary-foreground print:p-0">
      <Link
        to={`/recipes/${recipe._id}`}
        className="hover:underline font-semibold print:text-black print:text-wrap"
      >
        {recipe.title}
      </Link>
      <div className="flex gap-1 print:hidden items-center">
        <Button
          size="icon-sm"
          variant="ghost"
          title="Đổi món"
          aria-label={`Đổi món ${recipe.title}`}
          onClick={onChoose}
        >
          <RiArrowLeftRightLine />
        </Button>
        <Button
          size="icon-sm"
          variant="ghost"
          title="Bỏ món"
          aria-label={`Bỏ món ${recipe.title}`}
          onClick={onRemove}
        >
          <RiCloseLine />
        </Button>
      </div>
    </div>
  );
}

export { MealSlot };
