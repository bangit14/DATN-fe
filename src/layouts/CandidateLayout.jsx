import React from "react";
import { Outlet } from "react-router-dom";
import HeaderNavbar from "components/Navbars/HeaderNavbar"; 
import MainFooter from "components/Footers/MainFooter";
import ChatWidget from "components/Chat/ChatWidget"; 

export default function CandidateLayout() {
  return (
    <>
      <HeaderNavbar />
      <main className="pt-20 bg-blueGray-100 min-h-screen">
        <Outlet />
      </main>
      <MainFooter />
      <ChatWidget />
    </>
  );
}
