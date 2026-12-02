import { Navigate, type RouteObject } from "react-router";
import { AdminLayout } from "@/features/auth-layout/AdminLayout";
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

export const adminRoutes: RouteObject[] = [
  {
    path: "/admin",
    element: (
      <ProtectedRoute>
        <RoleRoute role="admin">
          <AdminLayout />
        </RoleRoute>
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate replace to="/admin/users" /> },
      { path: "users", element: <AdminUsersPage /> },
    ],
  },
];

export const authLayoutRoutes: RouteObject[] = [
  ...authPageRoutes,
  ...profileRoutes,
  ...adminRoutes,
];

export { NotFoundPage, ProtectedRoute, RoleRoute };
