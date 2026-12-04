import type { Ingredient } from "@/api/recipe.api";
import type { MealPlan } from "@/api/user.api";
import {
  type DayKey,
  DAY_KEYS,
  DAY_LABELS,
  MEAL_KEYS,
  MEAL_LABELS,
} from "../mealPlanSlice";

export const SHOPPING_CHECKED_STORAGE_KEY = "meal-plan-shopping-checked";
export const SHOPPING_DAYS_STORAGE_KEY = "meal-plan-shopping-days";

export interface ShoppingListItem {
  key: string;
  name: string;
  amounts: string;
  usedFor: string[];
}

export interface ShoppingRecipeGroup {
  recipeId: string;
  title: string;
  locations: string[];
  mealCount: number;
  ingredients: Ingredient[];
}

interface RecipeIngredient {
  ingredient: Ingredient;
  recipeId: string;
  recipeTitle: string;
}

interface IngredientTotals {
  name: string;
  units: Record<string, number>;
  recipes: { id: string; title: string }[];
}

function normalizeIngredientName(name: string) {
  return name.trim().toLowerCase();
}

function normalizeUnit(unit: string) {
  const normalizedUnit = unit.trim().toLowerCase();
  if (["g", "gr", "gram"].includes(normalizedUnit)) {
    return { unit: "g", factor: 1 };
  }
  if (normalizedUnit === "kg") return { unit: "g", factor: 1000 };
  if (normalizedUnit === "ml") return { unit: "ml", factor: 1 };
  if (normalizedUnit === "l") return { unit: "ml", factor: 1000 };
  return { unit: normalizedUnit, factor: 1 };
}

function formatNumber(amount: number) {
  const roundedAmount = Math.round(amount * 100) / 100;
  return roundedAmount.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
}

function formatAmount(total: number, unit: string) {
  if (unit === "g" && total >= 1000) {
    return `${formatNumber(total / 1000)} kg`;
  }
  if (unit === "ml" && total >= 1000) {
    return `${formatNumber(total / 1000)} l`;
  }
  return `${formatNumber(total)} ${unit}`;
}

function formatIngredientAmount(quantity: number, unit: string) {
  return `${formatNumber(quantity)} ${unit}`;
}

function buildShoppingList(
  plan: MealPlan,
  selectedDays: readonly DayKey[] = DAY_KEYS,
) {
  const days = DAY_KEYS.filter((day) => selectedDays.includes(day));
  const ingredients = days.flatMap((day) =>
    MEAL_KEYS.flatMap((meal) => {
      const recipe = plan.days[day][meal];
      return recipe
        ? recipe.ingredients.map((ingredient) => ({
            ingredient,
            recipeId: recipe._id,
            recipeTitle: recipe.title,
          }))
        : [];
    }),
  );

  const totals = ingredients.reduce<Record<string, IngredientTotals>>(
    (result, entry: RecipeIngredient) => {
      const { ingredient, recipeId, recipeTitle } = entry;
      const key = normalizeIngredientName(ingredient.name);
      const { unit, factor } = normalizeUnit(ingredient.unit);
      const current = result[key] ?? {
        name: ingredient.name.trim(),
        units: {},
        recipes: [],
      };
      const alreadyUsedByRecipe = current.recipes.some(
        (recipe) => recipe.id === recipeId,
      );

      return {
        ...result,
        [key]: {
          name: current.name,
          units: {
            ...current.units,
            [unit]:
              (current.units[unit] ?? 0) + ingredient.quantity * factor,
          },
          recipes: alreadyUsedByRecipe
            ? current.recipes
            : [...current.recipes, { id: recipeId, title: recipeTitle }],
        },
      };
    },
    {},
  );

  return Object.entries(totals).map(([key, item]) => ({
    key,
    name: item.name,
    amounts: Object.entries(item.units)
      .map(([unit, total]) => formatAmount(total, unit))
      .join(" + "),
    usedFor: item.recipes.map((recipe) => recipe.title),
  }));
}

function buildShoppingListByRecipe(
  plan: MealPlan,
  selectedDays: readonly DayKey[] = DAY_KEYS,
): ShoppingRecipeGroup[] {
  const days = DAY_KEYS.filter((day) => selectedDays.includes(day));
  const recipeUses = days.flatMap((day) =>
    MEAL_KEYS.flatMap((meal) => {
      const recipe = plan.days[day][meal];
      return recipe
        ? [
            {
              recipe,
              location: `${DAY_LABELS[day]} - ${MEAL_LABELS[meal]}`,
            },
          ]
        : [];
    }),
  );

  const groups = recipeUses.reduce<
    Record<string, ShoppingRecipeGroup>
  >((result, use) => {
    const current = result[use.recipe._id];
    const group: ShoppingRecipeGroup = current
      ? {
          ...current,
          locations: [...current.locations, use.location],
          mealCount: current.mealCount + 1,
        }
      : {
          recipeId: use.recipe._id,
          title: use.recipe.title,
          locations: [use.location],
          mealCount: 1,
          ingredients: use.recipe.ingredients,
        };

    return { ...result, [use.recipe._id]: group };
  }, {});

  return Object.values(groups);
}

export {
  buildShoppingList,
  buildShoppingListByRecipe,
  formatAmount,
  formatIngredientAmount,
  normalizeIngredientName,
  normalizeUnit,
};
