import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useAuth } from "@/contexts/AuthContext";
import { ShoppingByIngredient } from "./components/ShoppingByIngredient";
import { ShoppingByRecipe } from "./components/ShoppingByRecipe";
import { ShoppingListEmptyState } from "./components/ShoppingListEmptyState";
import { ShoppingListHeader } from "./components/ShoppingListHeader";
import {
  buildShoppingList,
  getShoppingPlanIdentity,
  SHOPPING_CHECKED_STORAGE_KEY,
  SHOPPING_DAYS_STORAGE_KEY,
} from "./utils/shoppingList";
import { buildShoppingListByRecipe } from "./utils/shoppingRecipes";
import { DAY_KEYS, type DayKey } from "./mealPlanSlice";

interface ShoppingChecksByAccount {
  [accountId: string]: {
    planIdentity: string;
    checked: Record<string, boolean>;
  };
}

interface ShoppingListTabProps {
  onShowMealPlan: () => void;
}

function keepChecksForItems(
  checked: Record<string, boolean>,
  items: ReturnType<typeof buildShoppingList>,
) {
  return Object.fromEntries(
    items.flatMap((item) => (checked[item.key] ? [[item.key, true]] : [])),
  );
}

function ShoppingListTab({ onShowMealPlan }: ShoppingListTabProps) {
  const { user } = useAuth();
  const plan = useSelector((state: RootState) => state.mealPlan.plan);
  const [checksByAccount, setChecksByAccount] =
    useLocalStorage<ShoppingChecksByAccount>(
    SHOPPING_CHECKED_STORAGE_KEY,
    {},
  );
  const [selectedDays, setSelectedDays] = useLocalStorage<DayKey[]>(
    SHOPPING_DAYS_STORAGE_KEY,
    [...DAY_KEYS],
  );
  const [activeTab, setActiveTab] = useState("ingredients");
  const accountId = user?._id ?? "anonymous";
  const planIdentity = getShoppingPlanIdentity(plan);
  const storedChecks = checksByAccount[accountId];

  const items = useMemo(
    () =>
      plan && selectedDays.length > 0
        ? buildShoppingList(plan, selectedDays)
        : [],
    [plan, selectedDays],
  );
  const allItems = useMemo(
    () => (plan ? buildShoppingList(plan) : []),
    [plan],
  );
  const recipes = useMemo(
    () =>
      plan && selectedDays.length > 0
        ? buildShoppingListByRecipe(plan, selectedDays)
        : [],
    [plan, selectedDays],
  );
  const allRecipes = useMemo(
    () => (plan ? buildShoppingListByRecipe(plan) : []),
    [plan],
  );
  const checked =
    storedChecks?.planIdentity === planIdentity
      ? storedChecks.checked
      : keepChecksForItems(storedChecks?.checked ?? {}, allItems);

  useEffect(() => {
    if (!storedChecks || storedChecks.planIdentity === planIdentity) return;

    setChecksByAccount((previous) => {
      const currentChecks = previous[accountId];
      if (!currentChecks || currentChecks.planIdentity === planIdentity) {
        return previous;
      }

      return {
        ...previous,
        [accountId]: {
          planIdentity,
          checked: keepChecksForItems(currentChecks.checked, allItems),
        },
      };
    });
  }, [accountId, allItems, planIdentity, setChecksByAccount, storedChecks]);

  const checkedCount = items.filter((item) => checked[item.key]).length;

  const toggleDay = (day: DayKey) => {
    setSelectedDays((previous) =>
      previous.includes(day)
        ? previous.filter((selectedDay) => selectedDay !== day)
        : [...previous, day],
    );
  };

  return (
    <section className="space-y-5">
      <ShoppingListHeader
        selectedDays={selectedDays}
        itemCount={items.length}
        recipeCount={recipes.length}
        checkedCount={checkedCount}
        onToggleDay={toggleDay}
        onSelectAll={() => setSelectedDays([...DAY_KEYS])}
        onClear={() => setSelectedDays([])}
      />
      <ShoppingListEmptyState
        hasRecipes={allRecipes.length > 0}
        hasSelectedRecipes={recipes.length > 0}
        selectedDays={selectedDays}
        itemCount={items.length}
        checkedCount={checkedCount}
        onSelectAll={() => setSelectedDays([...DAY_KEYS])}
        onShowMealPlan={onShowMealPlan}
      />
      {allRecipes.length > 0 &&
        selectedDays.length > 0 &&
        recipes.length > 0 && (
          <Tabs
            value={activeTab}
            onValueChange={(value) => {
              if (typeof value === "string") setActiveTab(value);
            }}
            className="space-y-4"
          >
            <TabsList className="print:hidden">
              <TabsTrigger
                value="ingredients"
                className="text-foreground! text-sm! dark:text-foreground!"
              >
                Theo nguyên liệu
              </TabsTrigger>
              <TabsTrigger
                value="recipes"
                className="text-foreground! text-sm! dark:text-foreground!"
              >
                Theo từng món
              </TabsTrigger>
            </TabsList>
            <TabsContent value="ingredients">
              {items.length > 0 && (
                <ShoppingByIngredient
                  items={items}
                  checked={checked}
                  onToggle={(key, isChecked) =>
                    setChecksByAccount((previous) => ({
                      ...previous,
                      [accountId]: {
                        planIdentity,
                        checked: {
                          ...checked,
                          [key]: isChecked,
                        },
                      },
                    }))
                  }
                />
              )}
            </TabsContent>
            <TabsContent value="recipes">
              <ShoppingByRecipe recipes={recipes} />
            </TabsContent>
          </Tabs>
        )}
    </section>
  );
}

export { ShoppingListTab };
