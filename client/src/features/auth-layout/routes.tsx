import type { RouteObject } from "react-router";
import { PagePlaceholder } from "@/components/shared/PagePlaceholder";

export const authLayoutRoutes: RouteObject[] = [
  {
    path: "/login",
    element: <PagePlaceholder title="Đăng nhập" />,
  },
  {
    path: "/register",
    element: <PagePlaceholder title="Đăng ký" />,
  },
];
