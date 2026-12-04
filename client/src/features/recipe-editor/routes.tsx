import type { RouteObject } from "react-router";
import { ProtectedRoute, RoleRoute } from "@/features/auth-layout/routes";
import { AdminRecipesPage } from "./pages/AdminRecipesPage";
import { CreateRecipePage } from "./pages/CreateRecipePage";
import { EditRecipePage } from "./pages/EditRecipePage";
import { MyRecipesPage } from "./pages/MyRecipesPage";

export const recipeEditorRoutes: RouteObject[] = [
  {
    path: "/recipes/new",
    element: (
      <ProtectedRoute>
        <CreateRecipePage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/recipes/:recipeId/edit",
    element: (
      <ProtectedRoute>
        <EditRecipePage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/my-recipes",
    element: (
      <ProtectedRoute>
        <MyRecipesPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/recipes",
    element: (
      <ProtectedRoute>
        <RoleRoute role="admin">
          <AdminRecipesPage />
        </RoleRoute>
      </ProtectedRoute>
    ),
  },
];