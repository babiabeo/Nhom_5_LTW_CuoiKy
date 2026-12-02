import type { RouteObject } from "react-router";
import { PagePlaceholder } from "@/components/shared/PagePlaceholder";

export const recipeEditorRoutes: RouteObject[] = [
  {
    path: "/recipes/new",
    element: <PagePlaceholder title="Tạo công thức" />,
  },
  {
    path: "/recipes/:recipeId/edit",
    element: <PagePlaceholder title="Chỉnh sửa công thức" />,
  },
];
