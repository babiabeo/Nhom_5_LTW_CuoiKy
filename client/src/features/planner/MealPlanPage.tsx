import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/app/store";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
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
import { SHOPPING_CHECKED_STORAGE_KEY } from "./utils/shoppingList";

function MealPlanPage() {
  const dispatch = useDispatch<AppDispatch>();
  const plan = useSelector((state: RootState) => state.mealPlan.plan);
  const [target, setTarget] = useState<{ day: DayKey; meal: MealKey } | null>(
    null,
  );
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [clearError, setClearError] = useState<string | null>(null);

  if (!plan) return null;

  const clearWeek = async () => {
    setClearing(true);
    setClearError(null);

    try {
      await dispatch(saveMealPlan(toMealPlanUpdate(null))).unwrap();
      window.localStorage.removeItem(SHOPPING_CHECKED_STORAGE_KEY);
      setClearDialogOpen(false);
    } catch (error: unknown) {
      setClearError(
        error instanceof Error
          ? error.message
          : typeof error === "object" &&
              error !== null &&
              "message" in error &&
              typeof error.message === "string"
            ? error.message
            : "Không thể xóa thực đơn. Vui lòng thử lại.",
      );
    } finally {
      setClearing(false);
    }
  };

  const saveSlot = (day: DayKey, meal: MealKey, recipeId: string | null) => {
    const update = toMealPlanUpdate(plan);
    update[day][meal] = recipeId;
    dispatch(saveMealPlan(update));
  };

  return (
    <section className="space-y-4">
      <div className="flex justify-end">
        <AlertDialog
          open={clearDialogOpen}
          onOpenChange={(open) => {
            if (clearing) return;
            setClearDialogOpen(open);
            if (open) setClearError(null);
          }}
        >
          <AlertDialogTrigger
            render={<Button variant="destructive" disabled={clearing} />}
          >
            Xóa toàn bộ thực đơn tuần
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Xóa toàn bộ thực đơn tuần?</AlertDialogTitle>
              <AlertDialogDescription>
                Tất cả 21 ô trong thực đơn hiện tại sẽ được làm trống. Thao tác
                này không thể hoàn tác.
              </AlertDialogDescription>
            </AlertDialogHeader>
            {clearError && (
              <p role="alert" className="text-sm text-destructive">
                {clearError}
              </p>
            )}
            <AlertDialogFooter>
              <AlertDialogCancel disabled={clearing}>Hủy</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                disabled={clearing}
                onClick={(event) => {
                  event.preventDefault();
                  void clearWeek();
                }}
              >
                {clearing ? "Đang xóa..." : "Xóa toàn bộ"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
      <div
        className={`overflow-x-auto ${clearing ? "pointer-events-none opacity-60" : ""}`}
        aria-busy={clearing}
        inert={clearing}
      >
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