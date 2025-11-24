import { useAuth } from "@/providers/AuthProvider";
import { type ReactNode } from "react";
import { Navigate } from "react-router-dom";

type Props = {
  children: ReactNode;
};

export const PublicRoute = ({ children }: Props) => {
  const { isLoading, isAuthenticated } = useAuth();

  if (isLoading) return null;
  return isAuthenticated ? <Navigate to="/" replace /> : children;
};

export const ProtectedRoute = ({ children }: Props) => {
  const { isLoading, isAuthenticated } = useAuth();

  if (isLoading) return null;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};
