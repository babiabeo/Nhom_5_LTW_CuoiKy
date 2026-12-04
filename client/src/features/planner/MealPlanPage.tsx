import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/app/store";
import {
  DAY_KEYS,
  DAY_LABELS,
  MEAL_KEYS,
  MEAL_LABELS,
  saveMealPlan,
  toMealPlanUpdate,
  type DayKey,
  type MealKey,
} from "./mealPlanSlice";
import { MealSlot } from "./components/MealSlot";
import { RecipePickerDialog } from "./components/RecipePickerDialog";

function MealPlanPage() {
  const dispatch = useDispatch<AppDispatch>();
  const plan = useSelector((state: RootState) => state.mealPlan.plan);
  const [target, setTarget] = useState<{ day: DayKey; meal: MealKey } | null>(
    null,
  );

  if (!plan) return null;

  const saveSlot = (day: DayKey, meal: MealKey, recipeId: string | null) => {
    const update = toMealPlanUpdate(plan);
    update[day][meal] = recipeId;
    dispatch(saveMealPlan(update));
  };

  return (
    <section className="space-y-4">
      <div className="overflow-x-auto">
        <table className="w-full border text-sm">
          <thead>
            <tr className="bg-muted text-left">
              <th className="border p-2">Ngày</th>
              {MEAL_KEYS.map((meal) => (
                <th key={meal} className="border p-2">
                  {MEAL_LABELS[meal]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DAY_KEYS.map((day) => (
              <tr key={day}>
                <td className="border p-2 font-medium">{DAY_LABELS[day]}</td>
                {MEAL_KEYS.map((meal) => (
                  <td key={meal} className="border p-2 align-top">
                    <MealSlot
                      recipe={plan.days[day][meal]}
                      onChoose={() => setTarget({ day, meal })}
                      onRemove={() => saveSlot(day, meal, null)}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {target && (
        <RecipePickerDialog
          open={Boolean(target)}
          title={`Chọn món cho ${DAY_LABELS[target.day]} - ${MEAL_LABELS[target.meal]}`}
          selectedRecipeId={plan.days[target.day][target.meal]?._id ?? null}
          onPick={(recipeId) => {
            saveSlot(target.day, target.meal, recipeId);
            setTarget(null);
          }}
          onClose={() => setTarget(null)}
        />
      )}
    </section>
  );
}

export { MealPlanPage };