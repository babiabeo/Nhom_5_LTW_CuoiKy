import { createBrowserRouter, Navigate, type RouteObject } from "react-router";
import {
  authPageRoutes,
  profileRoutes,
  adminUsersRoute,
  ProtectedRoute,
  RoleRoute,
  NotFoundPage,
} from "@/features/auth-layout/routes";
import { plannerRoutes } from "@/features/planner/routes";
import { recipeBrowseRoutes } from "@/features/recipe-browse/routes";
import {
  recipeEditorRoutes,
  adminRecipesRoute,
} from "@/features/recipe-editor/routes";
import { socialRoutes, adminCategoriesRoute } from "@/features/social/routes";

import { Layout } from "@/features/auth-layout/Layout";

const routes: RouteObject[] = [
  ...authPageRoutes,
  {
    path: "/",
    element: <Layout />,
    children: [
      ...recipeBrowseRoutes,
      ...plannerRoutes,
      ...recipeEditorRoutes,
      ...socialRoutes,
      ...profileRoutes,
    ],
  },
  {
    path: "/admin",
    element: (
      <ProtectedRoute>
        <RoleRoute role="admin">
          <Layout />
        </RoleRoute>
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate replace to="/admin/users" /> },
      adminUsersRoute,
      adminCategoriesRoute,
      adminRecipesRoute,
    ],
  },
  { path: "*", element: <NotFoundPage /> },
];

export const router = createBrowserRouter(routes);

export { ProtectedRoute, RoleRoute };
