import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ requireOnboarded = true }) {
  const { isAuthenticated, isOnboarded } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    // Redirect to login page, but save the current location they were trying to go to
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (requireOnboarded && !isOnboarded) {
    // Redirect to onboarding page if they are not onboarded yet
    return <Navigate to="/onboarding" replace />;
  }

  return <Outlet />;
}
