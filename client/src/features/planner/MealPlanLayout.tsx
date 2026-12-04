import { useEffect } from "react";
import { NavLink, Outlet } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/app/store";
import { Button } from "@/components/ui/button";
import { fetchMealPlan } from "./mealPlanSlice";

function MealPlanLayout() {
  const dispatch = useDispatch<AppDispatch>();
  const { plan, loading, error } = useSelector(
    (state: RootState) => state.mealPlan,
  );

  useEffect(() => {
    dispatch(fetchMealPlan());
  }, [dispatch]);

  const tabClass = ({ isActive }: { isActive: boolean }) =>
    isActive
      ? "rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
      : "rounded-md px-3 py-2 text-sm hover:bg-muted";

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-3xl font-bold">Thực đơn tuần</h1>
        <Button
          variant="outline"
          className="print:hidden"
          onClick={() => window.print()}
        >
          In
        </Button>
      </div>
      <nav className="flex gap-2 print:hidden">
        <NavLink to="/meal-plan" end className={tabClass}>
          Thực đơn
        </NavLink>
        <NavLink to="/meal-plan/shopping-list" className={tabClass}>
          Danh sách đi chợ
        </NavLink>
      </nav>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {error && !plan && (
        <Button onClick={() => dispatch(fetchMealPlan())}>Thử lại</Button>
      )}
      {loading && !plan && <p>Đang tải...</p>}
      {plan && <Outlet />}
    </main>
  );
}

export { MealPlanLayout };