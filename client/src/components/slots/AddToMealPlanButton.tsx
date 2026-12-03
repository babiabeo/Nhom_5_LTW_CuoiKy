import { useEffect, useState, type FormEvent } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "@/components/ui/button";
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
  const { plan, status } = useSelector((state: RootState) => state.mealPlan);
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
      <Button variant="outline" onClick={() => setOpen(true)}>
        Thêm vào thực đơn
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Thêm món vào thực đơn tuần</DialogTitle>
          <DialogDescription>{recipe.title}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-1.5 text-sm">
            <span>Ngày</span>
            <select
              className="h-9 w-full rounded-md border border-input bg-background px-3"
              value={day}
              onChange={(e) => setDay(e.target.value as DayKey)}
            >
              {DAY_KEYS.map((key) => (
                <option key={key} value={key}>
                  {DAY_LABELS[key]}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1.5 text-sm">
            <span>Bữa ăn</span>
            <select
              className="h-9 w-full rounded-md border border-input bg-background px-3"
              value={meal}
              onChange={(e) => setMeal(e.target.value as MealKey)}
            >
              {MEAL_KEYS.map((key) => (
                <option key={key} value={key}>
                  {MEAL_LABELS[key]}
                </option>
              ))}
            </select>
          </label>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="submit" disabled={!plan || status === "saving"}>
              {status === "saving" ? "Đang lưu..." : "Lưu thực đơn"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export { AddToMealPlanButton };