import { RiCheckLine } from "@remixicon/react";
import { Checkbox } from "@/components/ui/checkbox";
import type { ShoppingListItem } from "../utils/shoppingList";
import { RecipeChips } from "./RecipeChips";

interface ShoppingIngredientRowProps {
  item: ShoppingListItem;
  checked: boolean;
  showRecipeChips: boolean;
  onToggle: (key: string, checked: boolean) => void;
}

function capitalizeIngredient(name: string) {
  return name
    ? `${name.slice(0, 1).toLocaleUpperCase("vi-VN")}${name.slice(1)}`
    : name;
}

function ShoppingIngredientRow({
  item,
  checked,
  showRecipeChips,
  onToggle,
}: ShoppingIngredientRowProps) {
  return (
    <li className="border-t border-border first:border-t-0">
      <label className="flex min-h-11 cursor-pointer items-center gap-3 px-3 py-2 transition-colors duration-150 hover:bg-muted motion-reduce:transition-none">
        <Checkbox
          className="size-5 bg-background [&[data-slot=checkbox]]:border-foreground! print:hidden"
          checked={checked}
          aria-label={`Đánh dấu ${item.name} đã mua`}
          onCheckedChange={(value) => onToggle(item.key, value === true)}
        />
        <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
          <span
            className={`min-w-0 text-foreground ${
              checked ? "font-normal line-through" : "font-medium"
            }`}
          >
            {capitalizeIngredient(item.name)}
          </span>
          <span
            className={`shrink-0 text-right tabular-nums text-foreground ${
              checked ? "font-medium" : "font-semibold"
            }`}
          >
            {item.amounts}
          </span>
          {checked && (
            <RiCheckLine
              className="size-5 shrink-0 text-foreground"
              aria-label="Đã mua"
              role="img"
            />
          )}
        </span>
      </label>
      {showRecipeChips && (
        <div className="px-3 pb-2 pl-11">
          <RecipeChips recipes={item.recipes} />
        </div>
      )}
    </li>
  );
}

export { ShoppingIngredientRow };
