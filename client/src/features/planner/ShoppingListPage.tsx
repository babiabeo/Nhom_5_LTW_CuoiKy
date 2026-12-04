import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { buildShoppingList } from "./utils/shoppingList";

function ShoppingListPage() {
  const plan = useSelector((state: RootState) => state.mealPlan.plan);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const items = useMemo(() => (plan ? buildShoppingList(plan) : []), [plan]);

  if (items.length === 0) {
    return <p className="text-muted-foreground">Chưa có món nào trong thực đơn.</p>;
  }

  return (
    <section className="space-y-3">
      <h2 className="font-heading text-xl font-semibold">Danh sách đi chợ</h2>
      <ul className="divide-y rounded-md border">
        {items.map((item) => (
          <li key={item.name} className="flex items-center gap-3 p-3">
            <input
              id={item.name}
              type="checkbox"
              className="print:hidden"
              checked={Boolean(checked[item.name])}
              onChange={(e) =>
                setChecked({ ...checked, [item.name]: e.target.checked })
              }
            />
            <label
              htmlFor={item.name}
              className={checked[item.name] ? "line-through" : ""}
            >
              {item.name}: {item.amounts}
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}

export { ShoppingListPage };