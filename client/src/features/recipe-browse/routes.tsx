import type { RouteObject } from "react-router";
import { HomePage } from "./pages/HomePage";
import { RecipeDetailPage } from "./pages/RecipeDetailPage";
import { RecipesPage } from "./pages/RecipesPage";
import { SearchRecipesPage } from "./pages/SearchRecipesPage";

export const recipeBrowseRoutes: RouteObject[] = [
  {
    path: "/",
    element: <HomePage />,
  },
  {
    path: "/recipes",
    element: <RecipesPage />,
  },
  {
    path: "/search",
    element: <SearchRecipesPage />,
  },
  {
    path: "/recipes/:recipeId",
    element: <RecipeDetailPage />,
  },
];