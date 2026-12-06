import type { RouteObject } from "react-router";
import { CookingPage } from "./CookingPage";
import { MealPlanPage } from "./MealPlanPage";

export const plannerRoutes: RouteObject[] = [
  {
    path: "/meal-plan",
    element: <MealPlanPage />,
  },
  {
    path: "/recipes/:recipeId/cook",
    element: <CookingPage />,
  },
];