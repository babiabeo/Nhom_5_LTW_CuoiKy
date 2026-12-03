import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Outlet, useParams } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { RECIPES_API, type RecipeSummary } from "@/api/recipe.api";
import type { MealPlan, PlannedRecipe } from "@/api/user.api";
import type { AppDispatch, RootState } from "@/app/store";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useFetch } from "@/hooks/useFetch";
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
} from "./mealPlanSlice";
import { useCountdown } from "./useCountdown";

export function MealPlanLayout() {
  const dispatch = useDispatch<AppDispatch>();
  const { plan, error } = useSelector((state: RootState) => state.mealPlan);

  useEffect(() => {
    dispatch(fetchMealPlan());
  }, [dispatch]);

  const tabClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-md px-3 py-2 text-sm font-medium ${
      isActive ? "bg-primary text-primary-foreground" : "hover:bg-muted"
    }`;

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8">
      <h1 className="font-heading text-3xl font-bold">Thực đơn tuần</h1>
      <nav className="flex gap-2 border-b pb-3 print:hidden">
        <NavLink to="/meal-plan" end className={tabClass}>
          Thực đơn
        </NavLink>
        <NavLink to="/meal-plan/shopping-list" className={tabClass}>
          Danh sách đi chợ
        </NavLink>
      </nav>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {plan ? (
        <Outlet />
      ) : error ? (
        <Button onClick={() => dispatch(fetchMealPlan())}>Thử tải lại</Button>
      ) : (
        <p className="text-muted-foreground">Đang tải thực đơn...</p>
      )}
    </main>
  );
}

interface MealSlotProps {
  recipe: PlannedRecipe | null;
  disabled: boolean;
  onChoose: () => void;
  onRemove: () => void;
}

function MealSlot({ recipe, disabled, onChoose, onRemove }: MealSlotProps) {
  if (!recipe) {
    return (
      <Button
        variant="outline"
        size="sm"
        className="print:hidden"
        disabled={disabled}
        onClick={onChoose}
      >
        + Chọn món
      </Button>
    );
  }

  return (
    <div className="space-y-1">
      <Link
        to={`/recipes/${recipe._id}/cook`}
        className="font-medium hover:underline"
      >
        {recipe.title}
      </Link>
      <div className="flex gap-1 print:hidden">
        <Button variant="ghost" size="sm" disabled={disabled} onClick={onChoose}>
          Đổi
        </Button>
        <Button variant="ghost" size="sm" disabled={disabled} onClick={onRemove}>
          Bỏ
        </Button>
      </div>
    </div>
  );
}

interface RecipePickerProps {
  title: string;
  saving: boolean;
  error: string | null;
  onPick: (recipeId: string) => void;
  onClose: () => void;
}

function RecipePicker({ title, saving, error, onPick, onClose }: RecipePickerProps) {
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [recipes, setRecipes] = useState<RecipeSummary[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await RECIPES_API.getAll({
          search: keyword.trim() || undefined,
          status: "approved",
          page,
          limit: 6,
        });
        if (ignore) return;
        setRecipes(data.recipes);
        setTotalPages(Math.max(data.pagination.totalPages, 1));
        setLoadError(null);
      } catch (err) {
        if (ignore) return;
        setLoadError((err as { message?: string }).message ?? "Không thể tải công thức.");
      } finally {
        if (!ignore) setLoading(false);
      }
    }, 400);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [keyword, page]);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <Input
          type="search"
          value={keyword}
          onChange={(e) => {
            setKeyword(e.target.value);
            setPage(1);
          }}
          placeholder="Tìm theo tên công thức..."
          aria-label="Tìm công thức"
        />
        {(loadError || error) && (
          <p role="alert" className="text-sm text-destructive">
            {loadError || error}
          </p>
        )}
        {loading ? (
          <p className="text-sm text-muted-foreground">Đang tải...</p>
        ) : recipes.length === 0 ? (
          <p className="text-sm text-muted-foreground">Không tìm thấy công thức.</p>
        ) : (
          <ul className="divide-y">
            {recipes.map((recipe) => (
              <li
                key={recipe._id}
                className="flex items-center justify-between gap-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{recipe.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {recipe.cookingTime} phút
                  </p>
                </div>
                <Button size="sm" disabled={saving} onClick={() => onPick(recipe._id)}>
                  Chọn
                </Button>
              </li>
            ))}
          </ul>
        )}
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
          >
            Trước
          </Button>
          <span className="text-sm text-muted-foreground">
            Trang {page} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            Tiếp
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function MealPlanPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { plan, status, error } = useSelector(
    (state: RootState) => state.mealPlan,
  );
  const [target, setTarget] = useState<{ day: DayKey; meal: MealKey } | null>(null);

  if (!plan) return null;

  const saving = status === "saving";

  const removeRecipe = (day: DayKey, meal: MealKey) => {
    const update = toMealPlanUpdate(plan);
    update[day][meal] = null;
    dispatch(saveMealPlan(update));
  };

  const pickRecipe = async (recipeId: string) => {
    if (!target) return;
    const update = toMealPlanUpdate(plan);
    update[target.day][target.meal] = recipeId;
    const result = await dispatch(saveMealPlan(update));
    if (saveMealPlan.fulfilled.match(result)) setTarget(null);
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {saving ? "Đang lưu..." : "Chọn món cho từng bữa trong tuần."}
        </p>
        <Button
          variant="outline"
          className="print:hidden"
          onClick={() => window.print()}
        >
          In thực đơn
        </Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Ngày</TableHead>
            {MEAL_KEYS.map((meal) => (
              <TableHead key={meal}>{MEAL_LABELS[meal]}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {DAY_KEYS.map((day) => (
            <TableRow key={day}>
              <TableCell className="font-medium">{DAY_LABELS[day]}</TableCell>
              {MEAL_KEYS.map((meal) => (
                <TableCell key={meal} className="whitespace-normal align-top">
                  <MealSlot
                    recipe={plan.days[day][meal]}
                    disabled={saving}
                    onChoose={() => setTarget({ day, meal })}
                    onRemove={() => removeRecipe(day, meal)}
                  />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {target && (
        <RecipePicker
          title={`Chọn món cho ${DAY_LABELS[target.day]} - ${MEAL_LABELS[target.meal]}`}
          saving={saving}
          error={error}
          onPick={pickRecipe}
          onClose={() => setTarget(null)}
        />
      )}
    </section>
  );
}

interface ShoppingItem {
  name: string;
  amounts: string;
}

function normalizeUnit(unit: string) {
  const u = unit.trim().toLowerCase();
  if (["g", "gr", "gram", "gam"].includes(u)) return { unit: "g", factor: 1 };
  if (u === "kg") return { unit: "g", factor: 1000 };
  if (u === "ml") return { unit: "ml", factor: 1 };
  if (["l", "lít", "lit"].includes(u)) return { unit: "ml", factor: 1000 };
  return { unit: u, factor: 1 };
}

function formatAmount(total: number, unit: string) {
  const round = (n: number) => Math.round(n * 100) / 100;
  if (unit === "g" && total >= 1000) return `${round(total / 1000)} kg`;
  if (unit === "ml" && total >= 1000) return `${round(total / 1000)} l`;
  return `${round(total)} ${unit}`.trim();
}

function buildShoppingList(plan: MealPlan): ShoppingItem[] {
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
        [name]: { ...units, [unit]: (units[unit] ?? 0) + item.quantity * factor },
      };
    },
    {},
  );

  return Object.entries(totals)
    .map(([name, units]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      amounts: Object.entries(units)
        .map(([unit, total]) => formatAmount(total, unit))
        .join(" + "),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "vi"));
}

export function ShoppingListPage() {
  const plan = useSelector((state: RootState) => state.mealPlan.plan);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const items = useMemo(() => (plan ? buildShoppingList(plan) : []), [plan]);

  if (items.length === 0) {
    return (
      <EmptyState
        title="Danh sách đang trống"
        description="Thêm món vào thực đơn để tạo danh sách đi chợ."
      />
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-xl font-semibold">Danh sách đi chợ</h2>
        <Button
          variant="outline"
          className="print:hidden"
          onClick={() => window.print()}
        >
          In danh sách
        </Button>
      </div>
      <ul className="divide-y rounded-md border">
        {items.map((item) => (
          <li key={item.name} className="flex items-center gap-3 p-3">
            <input
              id={item.name}
              type="checkbox"
              className="size-4 print:hidden"
              checked={Boolean(checked[item.name])}
              onChange={(e) =>
                setChecked({ ...checked, [item.name]: e.target.checked })
              }
            />
            <label
              htmlFor={item.name}
              className={checked[item.name] ? "text-muted-foreground line-through" : ""}
            >
              {item.name}: {item.amounts}
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CookingPage() {
  const { recipeId } = useParams();
  const {
    data: recipe,
    loading,
    error,
  } = useFetch(
    (signal) => RECIPES_API.getById(recipeId ?? "", signal),
    [recipeId],
    { enabled: Boolean(recipeId) },
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [minutes, setMinutes] = useState("0");
  const [seconds, setSeconds] = useState("0");
  const [timerError, setTimerError] = useState<string | null>(null);
  const { remaining, running, finished, start, pause, reset } = useCountdown();

  const handleStart = () => {
    if (remaining > 0) {
      start();
      return;
    }
    const m = Number(minutes);
    const s = Number(seconds);
    if (!(m >= 0 && s >= 0 && m * 60 + s > 0)) {
      setTimerError("Hãy nhập thời gian lớn hơn 0.");
      return;
    }
    setTimerError(null);
    start(m * 60 + s);
  };

  if (loading) {
    return <p className="px-4 py-10 text-muted-foreground">Đang tải công thức...</p>;
  }

  if (error || !recipe) {
    return (
      <main className="mx-auto max-w-2xl space-y-4 px-4 py-10">
        <p role="alert" className="text-destructive">
          {error ?? "Không tìm thấy công thức."}
        </p>
        <Link to="/meal-plan" className="text-primary hover:underline">
          Quay lại thực đơn
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-8">
      <Link to="/meal-plan" className="text-sm text-primary hover:underline">
        ← Thực đơn tuần
      </Link>
      <h1 className="font-heading text-3xl font-bold">{recipe.title}</h1>

      {recipe.steps.length === 0 ? (
        <EmptyState title="Công thức chưa có bước nấu" />
      ) : (
        <Card>
          <CardContent className="space-y-4 p-6">
            <p className="text-sm text-muted-foreground">
              Bước {stepIndex + 1} / {recipe.steps.length}
            </p>
            <p className="min-h-24 whitespace-pre-wrap text-lg">
              {recipe.steps[stepIndex].instruction}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={stepIndex === 0}
                onClick={() => setStepIndex(stepIndex - 1)}
              >
                Trước
              </Button>
              <Button
                disabled={stepIndex === recipe.steps.length - 1}
                onClick={() => setStepIndex(stepIndex + 1)}
              >
                Tiếp theo
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="space-y-4 p-6">
          <h2 className="font-heading text-lg font-semibold">Hẹn giờ</h2>
          <div className="flex flex-wrap items-end gap-3">
            <label className="space-y-1 text-sm">
              <span className="block">Phút</span>
              <Input
                type="number"
                min="0"
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                className="w-24"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="block">Giây</span>
              <Input
                type="number"
                min="0"
                max="59"
                value={seconds}
                onChange={(e) => setSeconds(e.target.value)}
                className="w-24"
              />
            </label>
            <Button onClick={handleStart} disabled={running}>
              {remaining > 0 ? "Tiếp tục" : "Bắt đầu"}
            </Button>
            <Button variant="outline" onClick={pause} disabled={!running}>
              Tạm dừng
            </Button>
            <Button variant="ghost" onClick={reset}>
              Đặt lại
            </Button>
          </div>
          {timerError && (
            <p role="alert" className="text-sm text-destructive">
              {timerError}
            </p>
          )}
          <p aria-live="polite" className="font-mono text-3xl font-semibold">
            {String(Math.floor(remaining / 60)).padStart(2, "0")}:
            {String(remaining % 60).padStart(2, "0")}
          </p>
          {finished && <p className="font-medium text-primary">Hết giờ!</p>}
        </CardContent>
      </Card>
    </main>
  );
}