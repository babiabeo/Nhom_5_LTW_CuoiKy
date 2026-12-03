import type { RouteObject } from "react-router";
import {
  CookingPage,
  MealPlanLayout,
  MealPlanPage,
  ShoppingListPage,
} from "./PlannerPages";

export const plannerRoutes: RouteObject[] = [
  {
    path: "/meal-plan",
    element: <MealPlanLayout />,
    children: [
      { index: true, element: <MealPlanPage /> },
      { path: "shopping-list", element: <ShoppingListPage /> },
    ],
  },
  {
    path: "/recipes/:recipeId/cook",
    element: <CookingPage />,
  },
];