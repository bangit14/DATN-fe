import React, { useEffect, useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import ChatWidget from "components/Chat/ChatWidget";
import AdminNavbar from "components/Navbars/AdminNavbar";
import EmployerSidebar from "components/Sidebar/EmployerSidebar";
import MainFooter from "components/Footers/MainFooter";
import profileService from "services/profileService";

export default function EmployerLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkCompanyStatus = async () => {
      try {
        const data = await profileService.getMyEmployerProfile();
        const hasCompany = data && data.company && data.company.id;
        const isOnboardingPage = location.pathname === "/employer/onboarding";

        if (!hasCompany) {
          if (!isOnboardingPage) {
            navigate("/employer/onboarding");
          }
        } else {
          if (isOnboardingPage) {
            navigate("/employer/dashboard");
          }
        }
      } catch (error) {
        console.error(error);
      } finally {
        setChecking(false);
      }
    };

    checkCompanyStatus();
  }, [navigate, location.pathname]);

  if (checking) {
    return (
      <div className="flex h-screen items-center justify-center bg-blueGray-100">
        <i className="fas fa-circle-notch fa-spin text-4xl text-blueGray-400"></i>
      </div>
    );
  }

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
      <ChatWidget />
    </>
  );
}
