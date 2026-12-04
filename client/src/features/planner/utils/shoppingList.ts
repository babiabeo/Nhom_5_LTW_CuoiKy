import type { MealPlan } from "@/api/user.api";
import { DAY_KEYS, MEAL_KEYS } from "../mealPlanSlice";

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

function formatAmount(total: number, unit: string) {
  const round = (amount: number) => Math.round(amount * 100) / 100;
  if (unit === "g" && total >= 1000) {
    return `${round(total / 1000)} kg`;
  }
  if (unit === "ml" && total >= 1000) {
    return `${round(total / 1000)} l`;
  }
  return `${round(total)} ${unit}`;
}

function buildShoppingList(plan: MealPlan) {
  const ingredients = DAY_KEYS.flatMap((day) =>
    MEAL_KEYS.flatMap((meal) => plan.days[day][meal]?.ingredients ?? []),
  );

  const totals = ingredients.reduce<Record<string, Record<string, number>>>(
    (result, item) => {
      const name = item.name.trim().toLowerCase();
      const { unit, factor } = normalizeUnit(item.unit);
      const units = result[name] ?? {};
      return {
        ...result,
        [name]: {
          ...units,
          [unit]: (units[unit] ?? 0) + item.quantity * factor,
        },
      };
    },
    {},
  );

  return Object.entries(totals).map(([name, units]) => ({
    name,
    amounts: Object.entries(units)
      .map(([unit, total]) => formatAmount(total, unit))
      .join(" + "),
  }));
}

export { buildShoppingList, formatAmount, normalizeUnit };
