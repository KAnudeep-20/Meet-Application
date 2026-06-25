import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function PublicRoute() {
  const { isAuthenticated, isOnboarded } = useAuth();

  if (isAuthenticated) {
    if (!isOnboarded) {
      return <Navigate to="/onboarding" replace />;
    }
    // Redirect to home page if already authenticated
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
