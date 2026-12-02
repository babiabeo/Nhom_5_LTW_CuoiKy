import { Navigate } from "react-router";
import type { ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";

function RoleRoute({
  role,
  children,
}: {
  role: "admin" | "user";
  children: ReactNode;
}) {
  const { user } = useAuth();

  if (user?.role !== role) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export { RoleRoute };
