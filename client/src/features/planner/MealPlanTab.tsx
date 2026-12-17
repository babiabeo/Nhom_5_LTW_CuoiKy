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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DAY_KEYS,
  DAY_LABELS,
  MEAL_KEYS,
  MEAL_LABELS,
  saveMealPlan,
  saveMealPlanInOrder,
  type DayKey,
  type MealKey,
} from "./mealPlanSlice";
import { MealSlot } from "./components/MealSlot";
import { RecipePickerDialog } from "./components/RecipePickerDialog";
import { RiBrush3Line } from "@remixicon/react";

function MealPlanTab() {
  const dispatch = useDispatch<AppDispatch>();
  const { plan, savingCount, saveError } = useSelector(
    (state: RootState) => state.mealPlan,
  );
  const [target, setTarget] = useState<{ day: DayKey; meal: MealKey } | null>(
    null,
  );
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [clearError, setClearError] = useState<string | null>(null);
  const isSaving = savingCount > 0;

  if (!plan) return null;

  const clearWeek = async () => {
    setClearing(true);
    setClearError(null);

    try {
      const result = await saveMealPlanInOrder(dispatch, { type: "clear" });
      if (saveMealPlan.rejected.match(result)) {
        throw new Error(result.error.message ?? "Không thể xóa thực đơn.");
      }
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
    void saveMealPlanInOrder(dispatch, {
      type: "set-slot",
      day,
      meal,
      recipeId,
    });
  };

  return (
    <section className="space-y-3">
      <div
        className={`overflow-hidden bg-card rounded-xl p-4 md:p-6 border border-border print:border-0 print:p-0 print:rounded-none ${clearing || isSaving ? "pointer-events-none opacity-60" : ""}`}
        aria-busy={clearing || isSaving}
        inert={clearing || isSaving}
      >
        {saveError && (
          <p role="alert" className="mb-4 text-sm text-destructive">
            {saveError}
          </p>
        )}
        <Table className="print:w-full print:table-fixed print:border-separate print:border-spacing-0 print:border-t print:border-l print:border-black print:text-black">
          <TableHeader>
            <TableRow>
              <TableHead className="print:border-r print:border-b print:border-black print:p-2 print:text-black">
                Ngày
              </TableHead>
              {MEAL_KEYS.map((meal) => (
                <TableHead
                  key={meal}
                  className="print:border-r print:border-b print:border-black print:p-2 print:text-black"
                >
                  {MEAL_LABELS[meal]}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {DAY_KEYS.map((day) => (
              <TableRow key={day} className="print:border-0">
                <TableCell className="font-medium print:border-r print:border-b print:border-black print:p-2">
                  {DAY_LABELS[day]}
                </TableCell>
                {MEAL_KEYS.map((meal) => (
                  <TableCell
                    key={meal}
                    className="print:border-r print:border-b print:border-black print:p-2"
                  >
                    <MealSlot
                      recipe={plan.days[day][meal]}
                      onChoose={() => setTarget({ day, meal })}
                      onRemove={() => saveSlot(day, meal, null)}
                    />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="flex justify-between items-center gap-2">
        <p className="italic print:hidden text-xs">
          Cập nhật lúc{" "}
          {new Date(plan.updatedAt).toLocaleString("vi-VN", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          })}
        </p>
        <AlertDialog
          open={clearDialogOpen}
          onOpenChange={(open) => {
            if (clearing || isSaving) return;
            setClearDialogOpen(open);
            if (open) setClearError(null);
          }}
        >
          <AlertDialogTrigger
            render={
              <Button variant="destructive" disabled={clearing || isSaving} />
            }
            className="print:hidden"
          >
            <RiBrush3Line /> Xóa toàn bộ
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
              <AlertDialogCancel disabled={clearing || isSaving}>
                Hủy
              </AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                disabled={clearing || isSaving}
                onClick={(event) => {
                  event.preventDefault();
                  void clearWeek();
                }}
              >
                {clearing || isSaving ? "Đang lưu..." : "Xóa"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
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

export { MealPlanTab };
