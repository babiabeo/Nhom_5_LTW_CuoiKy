import type { ShoppingListItem } from "../utils/shoppingList";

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
        const checkboxId = `shopping-${encodeURIComponent(item.key)}`;

        return (
          <li key={item.key} className="flex items-start gap-3 p-3">
            <input
              id={checkboxId}
              type="checkbox"
              className="print:hidden"
              checked={Boolean(checked[item.key])}
              onChange={(event) => onToggle(item.key, event.target.checked)}
            />
            <div>
              <label
                htmlFor={checkboxId}
                className={checked[item.key] ? "line-through" : ""}
              >
                {item.name}: {item.amounts}
              </label>
              <p className="text-xs text-muted-foreground">
                Dùng cho: {item.usedFor.join(", ")}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export { ShoppingByIngredient };
