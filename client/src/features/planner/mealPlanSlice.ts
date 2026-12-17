import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { USERS_API, type DayMeal, type MealPlan } from "@/api/user.api";
import type { AppDispatch } from "@/app/store";

export type DayKey = keyof MealPlan["days"];
export type MealKey = keyof DayMeal<unknown>;
export type MealPlanUpdate = Record<DayKey, DayMeal<string>>;
export type MealPlanChange =
  | { type: "set-slot"; day: DayKey; meal: MealKey; recipeId: string | null }
  | { type: "clear" };

export const DAY_KEYS: DayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
export const MEAL_KEYS: MealKey[] = ["breakfast", "lunch", "dinner"];

export const DAY_LABELS: Record<DayKey, string> = {
  mon: "Thứ hai",
  tue: "Thứ ba",
  wed: "Thứ tư",
  thu: "Thứ năm",
  fri: "Thứ sáu",
  sat: "Thứ bảy",
  sun: "Chủ nhật",
};

export const MEAL_LABELS: Record<MealKey, string> = {
  breakfast: "Bữa sáng",
  lunch: "Bữa trưa",
  dinner: "Bữa tối",
};

export function toMealPlanUpdate(plan: MealPlan | null): MealPlanUpdate {
  const result = {} as MealPlanUpdate;
  for (const day of DAY_KEYS) {
    result[day] = { breakfast: null, lunch: null, dinner: null };
    for (const meal of MEAL_KEYS) {
      result[day][meal] = plan?.days[day]?.[meal]?._id ?? null;
    }
  }
  return result;
}

interface MealPlanState {
  plan: MealPlan | null;
  fetching: boolean;
  savingCount: number;
  fetchError: string | null;
  saveError: string | null;
}

const initialState: MealPlanState = {
  plan: null,
  fetching: false,
  savingCount: 0,
  fetchError: null,
  saveError: null,
};

export const fetchMealPlan = createAsyncThunk("mealPlan/fetch", () =>
  USERS_API.getMealPlan(),
);

export const saveMealPlan = createAsyncThunk<
  MealPlan,
  MealPlanChange,
  { state: { mealPlan: MealPlanState } }
>(
  "mealPlan/save",
  (change, { getState }) => {
    const plan =
      change.type === "clear" ? null : getState().mealPlan.plan;
    const update = toMealPlanUpdate(plan);

    if (change.type === "set-slot") {
      update[change.day][change.meal] = change.recipeId;
    }

    return USERS_API.updateMealPlan(update);
  },
);

export type SaveMealPlanResult = Awaited<
  ReturnType<ReturnType<typeof saveMealPlan>>
>;

let saveQueue: Promise<void> = Promise.resolve();

export function saveMealPlanInOrder(
  dispatch: AppDispatch,
  change: MealPlanChange,
): Promise<SaveMealPlanResult> {
  const nextSave = saveQueue.then(() => dispatch(saveMealPlan(change)));
  saveQueue = nextSave.then(
    () => undefined,
    () => undefined,
  );
  return nextSave;
}

const mealPlanSlice = createSlice({
  name: "mealPlan",
  initialState,
  reducers: {
    clearMealPlanErrors(state) {
      state.fetchError = null;
      state.saveError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMealPlan.pending, (state) => {
        state.fetching = true;
        state.fetchError = null;
      })
      .addCase(fetchMealPlan.fulfilled, (state, action) => {
        state.fetching = false;
        state.plan = action.payload;
      })
      .addCase(fetchMealPlan.rejected, (state, action) => {
        state.fetching = false;
        state.fetchError =
          action.error.message ?? "Không thể tải thực đơn.";
      })
      .addCase(saveMealPlan.pending, (state) => {
        state.savingCount += 1;
        state.saveError = null;
      })
      .addCase(saveMealPlan.fulfilled, (state, action) => {
        state.savingCount = Math.max(0, state.savingCount - 1);
        state.plan = action.payload;
      })
      .addCase(saveMealPlan.rejected, (state, action) => {
        state.savingCount = Math.max(0, state.savingCount - 1);
        state.saveError =
          action.error.message ?? "Không thể lưu thực đơn.";
      });
  },
});

export const { clearMealPlanErrors } = mealPlanSlice.actions;
export const mealPlanReducer = mealPlanSlice.reducer;