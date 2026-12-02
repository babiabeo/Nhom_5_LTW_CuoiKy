import type { RouteObject } from "react-router";
import { PagePlaceholder } from "@/components/shared/PagePlaceholder";

export const socialRoutes: RouteObject[] = [
  {
    path: "/favorites",
    element: <PagePlaceholder title="Công thức yêu thích" />,
  },
  {
    path: "/profile",
    element: <PagePlaceholder title="Hồ sơ cá nhân" />,
  },
  {
    path: "/users/:id",
    element: <PagePlaceholder title="Hồ sơ người dùng" />,
  },
];
