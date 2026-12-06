import type { ShoppingListItem } from "../utils/shoppingList";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface ShoppingByIngredientProps {
  items: ShoppingListItem[];
  checked: Record<string, boolean>;
  onToggle: (key: string, checked: boolean) => void;
}

function ShoppingByIngredient({
  items,
  checked,
  onToggle,
}: ShoppingByIngredientProps) {
  if (items.length === 0) {
    return (
      <p className="text-muted-foreground">
        Chưa có món nào trong thực đơn.
      </p>
    );
  }

  return (
    <ul className="divide-y rounded-md border">
      {items.map((item) => {
        return (
          <li key={item.key} className="p-3">
            <Label className="flex cursor-pointer items-start gap-3 font-normal text-sm">
              <Checkbox
                className="mt-0.5 print:hidden"
                checked={Boolean(checked[item.key])}
                onCheckedChange={(isChecked) =>
                  onToggle(item.key, isChecked)
                }
              />
              <span className="min-w-0">
                <span className={checked[item.key] ? "line-through" : ""}>
                  {item.name}: {item.amounts}
                </span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  Dùng cho: {item.usedFor.join(", ")}
                </span>
              </span>
            </Label>
          </li>
        );
      })}
    </ul>
  );
}

export { ShoppingByIngredient };
