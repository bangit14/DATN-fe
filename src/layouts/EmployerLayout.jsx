import React from "react";
import { Outlet } from "react-router-dom";
import AdminNavbar from "components/Navbars/AdminNavbar";
import EmployerSidebar from "components/Sidebar/EmployerSidebar";
import MainFooter from "components/Footers/MainFooter";

export default function EmployerLayout() {
  return (
    <>
      <EmployerSidebar />
      <div className="relative md:ml-64 bg-blueGray-100 min-h-screen">
        <AdminNavbar />
        <div className="relative bg-blueGray-800 md:pt-32 pb-32 pt-12"></div>

        <div className="px-4 md:px-10 mx-auto w-full -mt-24">
          <Outlet />
          <MainFooter />
        </div>
      </div>
    </>
  );
}
