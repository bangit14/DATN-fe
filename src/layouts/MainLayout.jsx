import React from "react";
import { Outlet, Navigate } from "react-router-dom";
import MainFooter from "components/Footers/MainFooter";
import HeaderNavbar from "components/Navbars/HeaderNavbar"; 
import { useAuth } from "context/AuthContext";

export default function MainLayout() {
  const { user } = useAuth();
  const role = user?.role?.toUpperCase();

  // Admin cannot access public / candidate / common screens -> redirect to Admin Portal
  if (role && ['SUPER_ADMIN', 'ADMIN', 'SYSTEM_ADMIN'].includes(role)) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return (
    <>
      <HeaderNavbar />
      <main className="pt-20 min-h-screen">
        <Outlet />
      </main>
      <MainFooter />
    </>
  );
}