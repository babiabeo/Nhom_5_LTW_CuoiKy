import type { RouteObject } from "react-router";
import { PagePlaceholder } from "@/components/shared/PagePlaceholder";

export const recipeBrowseRoutes: RouteObject[] = [
  {
    path: "/",
    element: <PagePlaceholder title="Khám phá món ăn" />,
  },
  {
    path: "/recipes",
    element: <PagePlaceholder title="Danh sách công thức" />,
  },
  {
    path: "/recipes/:recipeId",
    element: <PagePlaceholder title="Chi tiết công thức" />,
  },
];
