import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/app/store";
import { Button } from "@/components/ui/button";
import { fetchMealPlan } from "./mealPlanSlice";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MealPlanTab } from "./MealPlanTab";
import { ShoppingListTab } from "./ShoppingListTab";
import { RiPrinterLine } from "@remixicon/react";
import { Skeleton } from "@/components/ui/skeleton";

function MealPlanPage() {
  const dispatch = useDispatch<AppDispatch>();
  const [activeTab, setActiveTab] = useState("meal-table");
  const { plan, loading, error } = useSelector(
    (state: RootState) => state.mealPlan,
  );

  useEffect(() => {
    dispatch(fetchMealPlan());
  }, [dispatch]);

  return (
    <section className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-border pb-5">
        <h1 className="font-heading text-3xl font-bold print:text-black">
          Thực đơn tuần
        </h1>
        <Button
          variant="secondary"
          className="print:hidden"
          onClick={window.print}
        >
          <RiPrinterLine />
          Lưu thành PDF
        </Button>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {error && !plan && (
        <Button onClick={() => dispatch(fetchMealPlan())}>Thử lại</Button>
      )}
      {loading && !plan && (
        <div
          className="space-y-4"
          aria-label="Đang tải thực đơn"
          aria-busy="true"
        >
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      )}
      {plan && (
        <Tabs
          value={activeTab}
          onValueChange={(value) => {
            if (typeof value === "string") setActiveTab(value);
          }}
        >
          <TabsList className="mb-6 print:hidden">
            <TabsTrigger value="meal-table">Thực đơn</TabsTrigger>
            <TabsTrigger value="shopping-list">Danh sách đi chợ</TabsTrigger>
          </TabsList>
          <TabsContent value="meal-table">
            <MealPlanTab />
          </TabsContent>
          <TabsContent value="shopping-list">
            <ShoppingListTab
              onShowMealPlan={() => setActiveTab("meal-table")}
            />
          </TabsContent>
        </Tabs>
      )}
    </section>
  );
}

export { MealPlanPage };
