import { Link } from "react-router";
import { Plus, Replace, X } from "lucide-react";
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
        variant="outline"
        className="print:hidden"
        onClick={onChoose}
      >
        <Plus />
        Chọn món
      </Button>
    );
  }

  return (
    <div className="flex w-fit items-center gap-2 py-1 pl-2 pr-1 rounded-lg text-xs bg-secondary">
      <Link to={`/recipes/${recipe._id}`} className="hover:underline font-semibold text-secondary-foreground">
        {recipe.title}
      </Link>
      <div className="flex gap-1 print:hidden items-center">
        <Button
          size="icon-sm"
          variant="outline"
          title="Đổi món"
          aria-label={`Đổi món ${recipe.title}`}
          onClick={onChoose}
        >
          <Replace />
        </Button>
        <Button
          size="icon-sm"
          variant="destructive"
          title="Bỏ món"
          aria-label={`Bỏ món ${recipe.title}`}
          onClick={onRemove}
        >
          <X />
        </Button>
      </div>
    </div>
  );
}

export { MealSlot };
