import type { RouteObject } from "react-router";
import { ProtectedRoute } from "@/features/auth-layout/ProtectedRoute";
import { FavoritesPage } from "./FavoritesPage";
import { UserProfilePage } from "./UserProfilePage";
import { AdminCategoriesPage } from "./AdminCategoriesPage";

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
];

export const adminCategoriesRoute: RouteObject = {
  path: "/admin/categories",
  element: <AdminCategoriesPage />,
};
