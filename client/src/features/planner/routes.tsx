import type { RouteObject } from "react-router";
import { PagePlaceholder } from "@/components/shared/PagePlaceholder";

export const plannerRoutes: RouteObject[] = [
  {
    path: "/meal-plan",
    element: <PagePlaceholder title="Thực đơn của tôi" />,
  },
];
