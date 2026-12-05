import type { RouteObject } from "react-router";
import { CookingPage } from "./CookingPage";
import { MealPlanLayout } from "./MealPlanLayout";
import { MealPlanPage } from "./MealPlanPage";
import { ShoppingListPage } from "./ShoppingListPage";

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