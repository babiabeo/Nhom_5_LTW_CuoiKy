import { createBrowserRouter, type RouteObject } from "react-router";
import { authLayoutRoutes } from "@/features/auth-layout/routes";
import { plannerRoutes } from "@/features/planner/routes";
import { recipeBrowseRoutes } from "@/features/recipe-browse/routes";
import { recipeEditorRoutes } from "@/features/recipe-editor/routes";
import { socialRoutes } from "@/features/social/routes";
import { PagePlaceholder } from "@/components/shared/PagePlaceholder";

const routes: RouteObject[] = [
  ...recipeBrowseRoutes,
  ...authLayoutRoutes,
  ...plannerRoutes,
  ...recipeEditorRoutes,
  ...socialRoutes,
  {
    path: "*",
    element: (
      <PagePlaceholder
        title="Không tìm thấy trang"
        description="Đường dẫn này không tồn tại."
      />
    ),
  },
];

export const router = createBrowserRouter(routes);
