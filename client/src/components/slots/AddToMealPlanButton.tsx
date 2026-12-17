import { useEffect, useState, type FormEvent } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "@/components/ui/button";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { AppDispatch, RootState } from "@/app/store";
import {
  clearMealPlanErrors,
  DAY_KEYS,
  DAY_LABELS,
  MEAL_KEYS,
  MEAL_LABELS,
  fetchMealPlan,
  saveMealPlan,
  saveMealPlanInOrder,
  type DayKey,
  type MealKey,
} from "@/features/planner/mealPlanSlice";

interface AddToMealPlanButtonProps {
  recipe: {
    _id: string;
    title: string;
  };
}

function selectFirstEmptySlot(
  plan: NonNullable<RootState["mealPlan"]["plan"]>,
  setDay: (day: DayKey) => void,
  setMeal: (meal: MealKey) => void,
) {
  for (const candidateDay of DAY_KEYS) {
    const emptyMeal = MEAL_KEYS.find(
      (candidateMeal) => !plan.days[candidateDay][candidateMeal],
    );
    if (!emptyMeal) continue;

    setDay(candidateDay);
    setMeal(emptyMeal);
    return;
  }
}

function AddToMealPlanButton({ recipe }: AddToMealPlanButtonProps) {
  const dispatch = useDispatch<AppDispatch>();
  const { plan, fetching, savingCount, fetchError } = useSelector(
    (state: RootState) => state.mealPlan,
  );
  const [open, setOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [day, setDay] = useState<DayKey>("mon");
  const [meal, setMeal] = useState<MealKey>("dinner");
  const [error, setError] = useState<string | null>(null);
  const isSaving = savingCount > 0;
  const currentRecipe = plan?.days[day][meal] ?? null;

  useEffect(() => {
    if (!open || plan || fetching || fetchError) return;
    dispatch(fetchMealPlan());
  }, [dispatch, fetchError, fetching, open, plan]);

  useEffect(() => {
    if (!open || !plan) return;
    selectFirstEmptySlot(plan, setDay, setMeal);
  }, [open, plan]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && isSaving) return;
    if (nextOpen) {
      setError(null);
      setConfirmOpen(false);
      dispatch(clearMealPlanErrors());
      if (plan) selectFirstEmptySlot(plan, setDay, setMeal);
    } else {
      setConfirmOpen(false);
    }
    setOpen(nextOpen);
  };

  const saveSelectedRecipe = async () => {
    setError(null);
    const result = await saveMealPlanInOrder(dispatch, {
      type: "set-slot",
      day,
      meal,
      recipeId: recipe._id,
    });

    if (saveMealPlan.rejected.match(result)) {
      setError(result.error.message ?? "Không thể lưu món vào thực đơn.");
      return;
    }

    setConfirmOpen(false);
    setOpen(false);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!plan || fetching || isSaving) return;

    if (currentRecipe && currentRecipe._id !== recipe._id) {
      setConfirmOpen(true);
      return;
    }
    if (currentRecipe?._id === recipe._id) {
      setError("Món này đã có trong ô thực đơn đang chọn.");
      return;
    }

    void saveSelectedRecipe();
  };

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <Button
          variant="secondary"
          onClick={() => handleOpenChange(true)}
          disabled={isSaving}
        >
          Thêm vào thực đơn
        </Button>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Thêm món vào thực đơn tuần</DialogTitle>
            <DialogDescription>{recipe.title}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            {fetching && (
              <p className="text-sm" role="status" aria-live="polite">
                Đang tải thực đơn tuần…
              </p>
            )}
            {fetchError && (
              <div className="space-y-2" role="alert">
                <p className="text-sm text-destructive">
                  Không tải được thực đơn: {fetchError}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  disabled={fetching || isSaving}
                  onClick={() => {
                    setError(null);
                    dispatch(clearMealPlanErrors());
                    dispatch(fetchMealPlan());
                  }}
                >
                  Thử tải lại
                </Button>
              </div>
            )}
            {plan && (
              <>
                <div className="space-y-1.5 text-sm">
                  <Label htmlFor="add-to-meal-plan-day">Ngày</Label>
                  <NativeSelect
                    id="add-to-meal-plan-day"
                    className="w-full"
                    value={day}
                    disabled={isSaving}
                    onChange={(event) =>
                      setDay(event.target.value as DayKey)
                    }
                  >
                    {DAY_KEYS.map((key) => (
                      <NativeSelectOption key={key} value={key}>
                        {DAY_LABELS[key]}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </div>
                <div className="space-y-1.5 text-sm">
                  <Label htmlFor="add-to-meal-plan-meal">Bữa ăn</Label>
                  <NativeSelect
                    id="add-to-meal-plan-meal"
                    className="w-full"
                    value={meal}
                    disabled={isSaving}
                    onChange={(event) =>
                      setMeal(event.target.value as MealKey)
                    }
                  >
                    {MEAL_KEYS.map((key) => (
                      <NativeSelectOption key={key} value={key}>
                        {MEAL_LABELS[key]}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </div>
                <p className="text-sm" aria-live="polite">
                  {currentRecipe
                    ? `Ô này hiện có món: ${currentRecipe.title}.`
                    : "Ô này đang trống."}
                </p>
              </>
            )}
            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
            <DialogFooter>
              <Button
                type="submit"
                disabled={!plan || fetching || isSaving || Boolean(fetchError)}
              >
                {isSaving
                  ? "Đang lưu..."
                  : fetching
                    ? "Đang tải thực đơn..."
                    : "Lưu thực đơn"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Thay món đang có?</AlertDialogTitle>
            <AlertDialogDescription>
              {currentRecipe
                ? `${DAY_LABELS[day]} · ${MEAL_LABELS[meal]} hiện có “${currentRecipe.title}”. Bạn có muốn thay bằng “${recipe.title}” không?`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSaving}>Giữ món hiện tại</AlertDialogCancel>
            <AlertDialogAction
              disabled={isSaving}
              onClick={(event) => {
                event.preventDefault();
                void saveSelectedRecipe();
              }}
            >
              {isSaving ? "Đang lưu..." : "Thay món"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export { AddToMealPlanButton };
