import React from "react";
import { Outlet } from "react-router-dom";
import AdminNavbar from "components/Navbars/AdminNavbar";
import Sidebar from "components/Sidebar/Sidebar";
import FooterAdmin from "components/Footers/FooterAdmin";

export default function AdminLayout() {
  return (
    <div className="bg-slate-50 min-h-screen">
      <Sidebar />
      <div className="relative md:ml-64 flex flex-col min-h-screen">
        <AdminNavbar />
        <main className="flex-1 p-6 md:p-8">
          <Outlet />
        </main>
        <FooterAdmin />
      </div>
    </div>
  );
}