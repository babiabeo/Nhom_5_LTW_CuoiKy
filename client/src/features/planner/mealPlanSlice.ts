import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { USERS_API, type DayMeal, type MealPlan } from "@/api/user.api";

export type DayKey = keyof MealPlan["days"];
export type MealKey = keyof DayMeal<unknown>;
export type MealPlanUpdate = Record<DayKey, DayMeal<string>>;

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
  status: "idle" | "loading" | "saving" | "succeeded" | "failed";
  error: string | null;
}

const initialState: MealPlanState = {
  plan: null,
  status: "idle",
  error: null,
};

export const fetchMealPlan = createAsyncThunk("mealPlan/fetch", async () => {
  return await USERS_API.getMealPlan();
});

export const saveMealPlan = createAsyncThunk(
  "mealPlan/save",
  async (plan: MealPlanUpdate) => {
    return await USERS_API.updateMealPlan(plan);
  },
);

const mealPlanSlice = createSlice({
  name: "mealPlan",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMealPlan.pending, (state) => {
        state.status = "loading";
        state.error = null;
        state.plan = null;
      })
      .addCase(fetchMealPlan.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.plan = action.payload;
      })
      .addCase(fetchMealPlan.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Không thể tải thực đơn.";
      })
      .addCase(saveMealPlan.pending, (state) => {
        state.status = "saving";
        state.error = null;
      })
      .addCase(saveMealPlan.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.plan = action.payload;
      })
      .addCase(saveMealPlan.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Không thể lưu thực đơn.";
      });
  },
});

export const mealPlanReducer = mealPlanSlice.reducer;