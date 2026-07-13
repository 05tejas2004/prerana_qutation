import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";

const ADMIN_ROLES = ["super_admin", "admin", "staff"];

export function RoleRedirect() {
  const { user, isAuthenticated, authChecked, isLoadingAuth } = useAuth();

  if (isLoadingAuth || !authChecked) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-[#0a3d2e] rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user && user.role === "employee") {
    return <Navigate to="/my-projects" replace />;
  }

  if (user && ADMIN_ROLES.includes(user.role)) {
    return <Navigate to="/admin" replace />;
  }

  return <Navigate to="/welcome" replace />;
}

export function AdminGuard() {
  const { user, isAuthenticated, authChecked, isLoadingAuth } = useAuth();

  if (isLoadingAuth || !authChecked) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-[#0a3d2e] rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user && (ADMIN_ROLES.includes(user.role) || user.role === "employee")) {
    return <Outlet />;
  }

  return <Navigate to="/welcome" replace />;
}