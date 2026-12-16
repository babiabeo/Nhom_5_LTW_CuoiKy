import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ShoppingByIngredient } from "./components/ShoppingByIngredient";
import { ShoppingByRecipe } from "./components/ShoppingByRecipe";
import {
  buildShoppingList,
  buildShoppingListByRecipe,
  SHOPPING_CHECKED_STORAGE_KEY,
  SHOPPING_DAYS_STORAGE_KEY,
} from "./utils/shoppingList";
import { DAY_KEYS, DAY_LABELS, type DayKey } from "./mealPlanSlice";
import { Separator } from "@/components/ui/separator";

function ShoppingListTab() {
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
    <section className="space-y-6">
      <div className="space-y-2 print:hidden bg-card rounded-xl p-4 md:p-6 border border-border">
        <p className="text-lg font-medium">Chọn ngày cần mua</p>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          {DAY_KEYS.map((day) => (
            <Label key={day} className="cursor-pointer font-normal text-sm">
              <Checkbox
                checked={selectedDays.includes(day)}
                onCheckedChange={(checked) =>
                  setSelectedDays((previous) => {
                    if (checked) {
                      return previous.includes(day)
                        ? previous
                        : [...previous, day];
                    }
                    return previous.filter(
                      (selectedDay) => selectedDay !== day,
                    );
                  })
                }
              />
              {DAY_LABELS[day]}
            </Label>
          ))}
        </div>
      </div>
      <Separator />
      {selectedDays.length === 0 ? (
        <p className="text-sm text-muted-foreground" role="status">
          Hãy chọn ít nhất một ngày để xem nguyên liệu cần mua.
        </p>
      ) : (
        <div className="bg-card rounded-xl p-4 md:p-6 border border-border print:border-0 print:p-0 print:rounded-none">
          <h1 className="text-lg font-medium mb-3">
            Danh sách nguyên liệu cần mua
          </h1>
          <Tabs
            value={activeTab}
            onValueChange={(value) => {
              if (typeof value === "string") setActiveTab(value);
            }}
            className="space-y-3"
          >
            <TabsList className="print:hidden">
              <TabsTrigger value="ingredients">Theo nguyên liệu</TabsTrigger>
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
        </div>
      )}
    </section>
  );
}

export { ShoppingListTab };
