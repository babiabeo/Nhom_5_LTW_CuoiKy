import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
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
} from "./utils/shoppingList";

function ShoppingListPage() {
  const plan = useSelector((state: RootState) => state.mealPlan.plan);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState("ingredients");
  const items = useMemo(() => (plan ? buildShoppingList(plan) : []), [plan]);
  const recipes = useMemo(
    () => (plan ? buildShoppingListByRecipe(plan) : []),
    [plan],
  );

  return (
    <section className="space-y-3">
      <h2 className="font-heading text-xl font-semibold">Danh sách đi chợ</h2>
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
    </section>
  );
}

export { ShoppingListPage };