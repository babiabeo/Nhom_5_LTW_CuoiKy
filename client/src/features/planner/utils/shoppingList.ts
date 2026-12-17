import type { Ingredient } from "@/api/recipe.api";
import type { MealPlan } from "@/api/user.api";
import {
  type DayKey,
  DAY_KEYS,
  MEAL_KEYS,
} from "../mealPlanSlice";

export const SHOPPING_CHECKED_STORAGE_KEY = "meal-plan-shopping-checked";
export const SHOPPING_DAYS_STORAGE_KEY = "meal-plan-shopping-days";

export interface ShoppingListItem {
  key: string;
  name: string;
  amounts: string;
  usedFor: string[];
  recipes: ShoppingRecipeReference[];
}

export interface ShoppingRecipeReference {
  id: string;
  title: string;
  imageUrl: string;
}

interface RecipeIngredient {
  ingredient: Ingredient;
  recipeId: string;
  recipeTitle: string;
  recipeImageUrl: string;
}

interface IngredientTotals {
  name: string;
  units: Record<string, number>;
  recipes: ShoppingRecipeReference[];
}

function normalizeIngredientName(name: string) {
  return name.trim().toLowerCase();
}

function getShoppingPlanIdentity(plan: MealPlan | null) {
  if (!plan) return "no-plan";

  const contents = DAY_KEYS.map((day) =>
    MEAL_KEYS.map((meal) => {
      const recipe = plan.days[day][meal];
      return recipe
        ? [
            recipe._id,
            recipe.ingredients.map(({ name, quantity, unit }) => [
              name,
              quantity,
              unit,
            ]),
          ]
        : null;
    }),
  );

  return JSON.stringify([plan.updatedAt, contents]);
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
            recipeImageUrl: recipe.imageUrl,
          }))
        : [];
    }),
  );

  const totals = ingredients.reduce<Record<string, IngredientTotals>>(
    (result, entry: RecipeIngredient) => {
      const { ingredient, recipeId, recipeTitle, recipeImageUrl } = entry;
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
            : [
                ...current.recipes,
                { id: recipeId, title: recipeTitle, imageUrl: recipeImageUrl },
              ],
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
    recipes: item.recipes,
  }));
}

export {
  buildShoppingList,
  formatAmount,
  formatIngredientAmount,
  getShoppingPlanIdentity,
  normalizeIngredientName,
  normalizeUnit,
};
