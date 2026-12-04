import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { ShoppingByIngredient } from "./components/ShoppingByIngredient";
import { ShoppingByRecipe } from "./components/ShoppingByRecipe";
import {
  buildShoppingList,
  buildShoppingListByRecipe,
  SHOPPING_CHECKED_STORAGE_KEY,
  SHOPPING_DAYS_STORAGE_KEY,
} from "./utils/shoppingList";
import { DAY_KEYS, DAY_LABELS, type DayKey } from "./mealPlanSlice";

function ShoppingListPage() {
  const plan = useSelector((state: RootState) => state.mealPlan.plan);
  const [checked, setChecked] = useLocalStorage<Record<string, boolean>>(
    SHOPPING_CHECKED_STORAGE_KEY,
    {},
  );
  const [selectedDays, setSelectedDays] = useLocalStorage<DayKey[]>(
    SHOPPING_DAYS_STORAGE_KEY,
    [...DAY_KEYS],
  );
  const [activeTab, setActiveTab] = useState("ingredients");

  const items = useMemo(
    () =>
      plan && selectedDays.length > 0
        ? buildShoppingList(plan, selectedDays)
        : [],
    [plan, selectedDays],
  );
  const recipes = useMemo(
    () =>
      plan && selectedDays.length > 0
        ? buildShoppingListByRecipe(plan, selectedDays)
        : [],
    [plan, selectedDays],
  );

  return (
    <section className="space-y-3">
      <h2 className="font-heading text-xl font-semibold">Danh sách đi chợ</h2>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Chọn ngày cần mua</legend>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          {DAY_KEYS.map((day) => (
            <label
              key={day}
              htmlFor={`shopping-day-${day}`}
              className="inline-flex items-center gap-2 text-sm"
            >
              <input
                id={`shopping-day-${day}`}
                type="checkbox"
                checked={selectedDays.includes(day)}
                onChange={() =>
                  setSelectedDays((previous) =>
                    previous.includes(day)
                      ? previous.filter((selectedDay) => selectedDay !== day)
                      : [...previous, day],
                  )
                }
              />
              {DAY_LABELS[day]}
            </label>
          ))}
        </div>
      </fieldset>
      {selectedDays.length === 0 ? (
        <p className="text-sm text-muted-foreground" role="status">
          Hãy chọn ít nhất một ngày để xem nguyên liệu cần mua.
        </p>
      ) : (
        <Tabs
          value={activeTab}
          onValueChange={(value) => {
            if (typeof value === "string") setActiveTab(value);
          }}
          className="space-y-3"
        >
          <TabsList className="print:hidden">
            <TabsTrigger value="ingredients">Gộp theo nguyên liệu</TabsTrigger>
            <TabsTrigger value="recipes">Theo từng món</TabsTrigger>
          </TabsList>
          <TabsContent value="ingredients">
            <ShoppingByIngredient
              items={items}
              checked={checked}
              onToggle={(key, isChecked) =>
                setChecked((previous) => ({ ...previous, [key]: isChecked }))
              }
            />
          </TabsContent>
          <TabsContent value="recipes">
            <ShoppingByRecipe recipes={recipes} />
          </TabsContent>
        </Tabs>
      )}
    </section>
  );
}

export { ShoppingListPage };