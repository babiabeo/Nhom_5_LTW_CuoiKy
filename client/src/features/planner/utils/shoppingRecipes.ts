import type { Ingredient } from "@/api/recipe.api";
import type { MealPlan } from "@/api/user.api";
import {
  type DayKey,
  DAY_KEYS,
  DAY_LABELS,
  MEAL_KEYS,
  MEAL_LABELS,
} from "../mealPlanSlice";

export interface ShoppingRecipeGroup {
  recipeId: string;
  title: string;
  imageUrl: string;
  cookingTime: number;
  locations: string[];
  mealCount: number;
  ingredients: Ingredient[];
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

  const groups = recipeUses.reduce<Record<string, ShoppingRecipeGroup>>(
    (result, use) => {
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
            imageUrl: use.recipe.imageUrl,
            cookingTime: use.recipe.cookingTime,
            locations: [use.location],
            mealCount: 1,
            ingredients: use.recipe.ingredients,
          };

      return { ...result, [use.recipe._id]: group };
    },
    {},
  );

  return Object.values(groups);
}

export { buildShoppingListByRecipe };
