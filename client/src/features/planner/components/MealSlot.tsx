import { Link } from "react-router";
import { Plus, Replace, Trash2 } from "lucide-react";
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
    <div className="flex items-start justify-between gap-2">
      <Link
        to={`/recipes/${recipe._id}/cook`}
        className="font-medium hover:underline"
      >
        {recipe.title}
      </Link>
      <div className="flex shrink-0 gap-1 print:hidden">
        <Button
          size="icon-lg"
          variant="secondary"
          title="Đổi món"
          aria-label={`Đổi món ${recipe.title}`}
          onClick={onChoose}
        >
          <Replace />
        </Button>
        <Button
          size="icon-lg"
          variant="destructive"
          title="Bỏ món"
          aria-label={`Bỏ món ${recipe.title}`}
          onClick={onRemove}
        >
          <Trash2 />
        </Button>
      </div>
    </div>
  );
}

export { MealSlot };
