import React from "react";
import { Outlet, Navigate } from "react-router-dom";
import HeaderNavbar from "components/Navbars/HeaderNavbar";
import MainFooter from "components/Footers/MainFooter";
import { useAuth } from "context/AuthContext";

export default function AuthLayout() {
  const { user } = useAuth();
  const role = user?.role?.toUpperCase();

  // If already logged in as Admin, redirect to Admin Dashboard
  if (role && ['SUPER_ADMIN', 'ADMIN', 'SYSTEM_ADMIN'].includes(role)) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc]">
      {/* Header Navigation Bar */}
      <HeaderNavbar />

      {/* Main Center Content */}
      <main className="flex-grow pt-24 pb-16 flex items-center justify-center px-4 sm:px-6">
        <div className="w-full max-w-lg mx-auto">
          <Outlet />
        </div>
      </main>

      {/* Footer */}
      <MainFooter />
    </div>
  );
}