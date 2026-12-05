import type { RouteObject } from "react-router";
import { ProtectedRoute } from "@/features/auth-layout/ProtectedRoute";
import { RoleRoute } from "@/features/auth-layout/RoleRoute";
import { AdminCategoriesPage } from "./AdminCategoriesPage";
import { FavoritesPage } from "./FavoritesPage";
import { UserProfilePage } from "./UserProfilePage";

export const socialRoutes: RouteObject[] = [
  {
    path: "/favorites",
    element: (
      <ProtectedRoute>
        <FavoritesPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/users/:id",
    element: <UserProfilePage />,
  },
  {
    path: "/admin/categories",
    element: (
      <ProtectedRoute>
        <RoleRoute role="admin">
          <AdminCategoriesPage />
        </RoleRoute>
      </ProtectedRoute>
    ),
  },
];
