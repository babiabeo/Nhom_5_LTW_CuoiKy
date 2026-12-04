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
import { RecipePicker } from "./components/RecipePicker";
import { useRecipeSearch } from "./hooks/useRecipeSearch";

function MealPlanPage() {
  const dispatch = useDispatch<AppDispatch>();
  const plan = useSelector((state: RootState) => state.mealPlan.plan);
  const [target, setTarget] = useState<{ day: DayKey; meal: MealKey } | null>(
    null,
  );
  const recipeSearch = useRecipeSearch(Boolean(target));

  if (!plan) return null;

  const saveSlot = (day: DayKey, meal: MealKey, recipeId: string | null) => {
    const update = toMealPlanUpdate(plan);
    update[day][meal] = recipeId;
    dispatch(saveMealPlan(update));
  };

  const openPicker = (day: DayKey, meal: MealKey) => {
    if (!target) recipeSearch.reset();
    setTarget({ day, meal });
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
                      onChoose={() => openPicker(day, meal)}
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
        <RecipePicker
          title={`Chọn món cho ${DAY_LABELS[target.day]} - ${MEAL_LABELS[target.meal]}`}
          recipes={recipeSearch.recipes}
          hasData={recipeSearch.hasData}
          keyword={recipeSearch.keyword}
          page={recipeSearch.page}
          totalPages={recipeSearch.totalPages}
          loading={recipeSearch.loading}
          error={recipeSearch.error}
          onKeywordChange={(keyword) => {
            recipeSearch.setKeyword(keyword);
            recipeSearch.setPage(1);
          }}
          onPageChange={recipeSearch.setPage}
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