import { useEffect, useState, type FormEvent } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "@/components/ui/button";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Label } from "@/components/ui/label";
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
  DAY_KEYS,
  DAY_LABELS,
  MEAL_KEYS,
  MEAL_LABELS,
  fetchMealPlan,
  saveMealPlan,
  toMealPlanUpdate,
  type DayKey,
  type MealKey,
} from "@/features/planner/mealPlanSlice";

interface AddToMealPlanButtonProps {
  recipe: {
    _id: string;
    title: string;
  };
}

function AddToMealPlanButton({ recipe }: AddToMealPlanButtonProps) {
  const dispatch = useDispatch<AppDispatch>();
  const { plan, loading } = useSelector((state: RootState) => state.mealPlan);
  const [open, setOpen] = useState(false);
  const [day, setDay] = useState<DayKey>("mon");
  const [meal, setMeal] = useState<MealKey>("dinner");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) dispatch(fetchMealPlan());
  }, [open, dispatch]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const update = toMealPlanUpdate(plan);
    update[day][meal] = recipe._id;
    setError(null);
    const result = await dispatch(saveMealPlan(update));
    if (saveMealPlan.rejected.match(result)) {
      setError(result.error.message ?? "Không thể thêm vào thực đơn.");
    } else {
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Thêm vào thực đơn
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Thêm món vào thực đơn tuần</DialogTitle>
          <DialogDescription>{recipe.title}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5 text-sm">
            <Label htmlFor="add-to-meal-plan-day">Ngày</Label>
            <NativeSelect
              id="add-to-meal-plan-day"
              className="w-full"
              value={day}
              onChange={(e) => setDay(e.target.value as DayKey)}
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
              onChange={(e) => setMeal(e.target.value as MealKey)}
            >
              {MEAL_KEYS.map((key) => (
                <NativeSelectOption key={key} value={key}>
                  {MEAL_LABELS[key]}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="submit" disabled={!plan || loading}>
              {loading && plan ? "Đang lưu..." : "Lưu thực đơn"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export { AddToMealPlanButton };