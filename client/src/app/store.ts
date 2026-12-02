import { configureStore } from "@reduxjs/toolkit";
import { mealPlanReducer } from "@/features/planner/mealPlanSlice";

export const store = configureStore({
  reducer: {
    mealPlan: mealPlanReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;