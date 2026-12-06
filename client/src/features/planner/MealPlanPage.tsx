import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/app/store";
import { Button } from "@/components/ui/button";
import { fetchMealPlan } from "./mealPlanSlice";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MealPlanTab } from "./MealPlanTab";
import { ShoppingListTab } from "./ShoppingListTab";
import { Printer } from "lucide-react";

function MealPlanPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { plan, loading, error } = useSelector(
    (state: RootState) => state.mealPlan,
  );

  useEffect(() => {
    dispatch(fetchMealPlan());
  }, [dispatch]);

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-3xl font-bold">Thực đơn tuần</h1>
        <Button
          variant="outline"
          className="print:hidden"
          onClick={window.print}
        >
          <Printer />
          Lưu thành PDF
        </Button>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {error && !plan && (
        <Button onClick={() => dispatch(fetchMealPlan())}>Thử lại</Button>
      )}
      {loading && !plan && <p>Đang tải...</p>}
      {plan && (
        <Tabs defaultValue="meal-table">
          <TabsList className="mb-6 print:hidden">
            <TabsTrigger value="meal-table">Thực đơn</TabsTrigger>
            <TabsTrigger value="shopping-list">Danh sách đi chợ</TabsTrigger>
          </TabsList>
          <TabsContent value="meal-table">
            <MealPlanTab />
          </TabsContent>
          <TabsContent value="shopping-list">
            <ShoppingListTab />
          </TabsContent>
        </Tabs>
      )}
    </section>
  );
}

export { MealPlanPage };
