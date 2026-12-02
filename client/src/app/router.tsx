import { createBrowserRouter, type RouteObject } from "react-router";
import {
  adminRoutes,
  authPageRoutes,
  profileRoutes,
  ProtectedRoute,
  RoleRoute,
  NotFoundPage,
} from "@/features/auth-layout/routes";
import { plannerRoutes } from "@/features/planner/routes";
import { recipeBrowseRoutes } from "@/features/recipe-browse/routes";
import { recipeEditorRoutes } from "@/features/recipe-editor/routes";
import { socialRoutes } from "@/features/social/routes";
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
  ...adminRoutes,
  { path: "*", element: <NotFoundPage /> },
];

export const router = createBrowserRouter(routes);

export { ProtectedRoute, RoleRoute };
