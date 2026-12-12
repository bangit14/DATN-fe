import React from "react";
import { Outlet } from "react-router-dom";
import AdminNavbar from "components/Navbars/AdminNavbar";
import EmployerSidebar from "components/Sidebar/EmployerSidebar";

export default function EmployerLayout() {
  return (
    <>
      <EmployerSidebar />
      <div className="relative md:ml-64 bg-background min-h-screen">
        <AdminNavbar />
        <div className="mx-auto w-full max-w-[1400px] px-4 py-6 md:px-8 md:py-8">
          <Outlet />
        </div>
      </div>
    </>
  );
}
