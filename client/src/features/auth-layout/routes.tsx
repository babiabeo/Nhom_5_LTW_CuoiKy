import { type RouteObject } from "react-router";
import { AdminUsersPage } from "@/features/auth-layout/AdminUsersPage";
import { LoginPage } from "@/features/auth-layout/LoginPage";
import { NotFoundPage } from "@/features/auth-layout/NotFoundPage";
import { ProfilePage } from "@/features/auth-layout/ProfilePage";
import { ProtectedRoute } from "@/features/auth-layout/ProtectedRoute";
import { RegisterPage } from "@/features/auth-layout/RegisterPage";
import { RoleRoute } from "@/features/auth-layout/RoleRoute";

export const authPageRoutes: RouteObject[] = [
  { path: "/login", element: <LoginPage /> },
  { path: "/register", element: <RegisterPage /> },
];

export const profileRoutes: RouteObject[] = [
  {
    path: "/profile",
    element: (
      <ProtectedRoute>
        <ProfilePage />
      </ProtectedRoute>
    ),
  },
];

export const adminUsersRoute: RouteObject = {
  path: "/admin/users",
  element: <AdminUsersPage />,
};

export { NotFoundPage, ProtectedRoute, RoleRoute };
