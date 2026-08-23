import React from "react";
import { Outlet } from "react-router-dom";
import MainFooter from "components/Footers/MainFooter";
import HeaderNavbar from "components/Navbars/HeaderNavbar"; 

export default function MainLayout() {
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