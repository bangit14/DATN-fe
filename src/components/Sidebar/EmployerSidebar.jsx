import React, { useState, useEffect, useCallback } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "context/AuthContext";
import profileService from "services/profileService";

export default function EmployerSidebar() {
  const [collapseShow, setCollapseShow] = useState("hidden");
  const location = useLocation();
  const { t } = useTranslation();
  const { user } = useAuth();

  const [hasCompany, setHasCompany] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);

  // 1. Tách hàm fetch ra và dùng useCallback để không bị tạo lại mỗi lần render
  const checkCompanyStatus = useCallback(async () => {
    if (user && user.role === "EMPLOYER") {
      try {
        const profile = await profileService.getMyEmployerProfile();
        
        // Kiểm tra kỹ cả object company hoặc companyId
        if (profile && (profile.company || profile.companyId)) {
          setHasCompany(true);
        } else {
          setHasCompany(false);
        }
      } catch (error) {
        console.error("Lỗi lấy thông tin Employer:", error);
        setHasCompany(false); 
      } finally {
        setLoadingProfile(false);
      }
    } else {
      setLoadingProfile(false);
    }
  }, [user]);

  // 2. useEffect: Vừa gọi lúc đầu, vừa lắng nghe sự kiện từ Onboarding
  useEffect(() => {
    // Gọi ngay lần đầu tiên
    checkCompanyStatus();

    // Định nghĩa hàm xử lý khi có sự kiện update
    const handleCompanyUpdate = () => {
      console.log("Sidebar: Nhận tín hiệu cập nhật công ty -> Fetch lại profile");
      setLoadingProfile(true); // Set loading để user thấy phản hồi
      checkCompanyStatus();
    };

    // Đăng ký lắng nghe sự kiện "COMPANY_UPDATED"
    window.addEventListener("COMPANY_UPDATED", handleCompanyUpdate);

    // Dọn dẹp listener khi component bị hủy
    return () => {
      window.removeEventListener("COMPANY_UPDATED", handleCompanyUpdate);
    };
  }, [checkCompanyStatus]);

  const isLocked = !loadingProfile && !hasCompany;
  const blocked = isLocked || loadingProfile;

  const menu = [
    { to: "/employer/dashboard", icon: "fa-house", label: t("dashboard", "Tổng quan") },
    { to: "/employer/create-job", icon: "fa-circle-plus", label: t("post_new_job", "Đăng tin tuyển dụng") },
    { to: "/employer/my-jobs", icon: "fa-briefcase", label: t("manage_my_jobs", "Quản lý tin đăng"), also: ["/employer/jobs"] },
    { to: "/employer/candidates", icon: "fa-users", label: t("employer_sidebar_002", "Hồ sơ ứng viên (ATS)"), also: ["/employer/posts"] },
    { to: "/employer/talent-pool", icon: "fa-star", label: t("employer_sidebar_003", "Kho tài năng & Sourcing") },
    { to: "/employer/analytics", icon: "fa-chart-line", label: t("employer_sidebar_004", "Báo cáo & Phân tích") },
    { to: "/employer/company-settings", icon: "fa-building", label: t("employer_sidebar_001", "Hồ sơ & Phân quyền HR"), also: ["/employer/profile"] },
  ];
  const isActive = (item) => [item.to, ...(item.also || [])].some((path) => location.pathname.startsWith(path));

  return (
    <nav className="relative z-40 flex flex-wrap items-center justify-between border-b border-gray-200 bg-white px-4 py-3 md:fixed md:inset-y-0 md:left-0 md:block md:w-64 md:overflow-y-auto md:border-b-0 md:border-r md:px-4 md:py-5">
      <div className="flex w-full flex-wrap items-center justify-between md:flex-col md:items-stretch">
        <button
          type="button"
          aria-label={t("open_menu", "Mở menu")}
          className="px-2 py-1 text-xl text-gray-500 md:hidden"
          onClick={() => setCollapseShow("bg-white m-2 p-4")}
        >
          <i className="fas fa-bars"></i>
        </button>

        <Link to="/employer/dashboard" className="flex flex-col px-2 md:pb-4 md:border-b md:border-gray-100">
          <span className="text-2xl font-bold tracking-[-0.04em] leading-none text-emerald-600">viechub</span>
          <span className="mt-1 text-xs font-semibold text-gray-500">{t("employer_portal", "Cổng nhà tuyển dụng")}</span>
        </Link>

        <div className={`absolute left-0 right-0 top-0 z-40 h-auto flex-1 overflow-y-auto rounded shadow md:relative md:mt-4 md:flex md:flex-col md:shadow-none md:opacity-100 ${collapseShow}`}>
          <div className="mb-3 flex items-center justify-between border-b border-gray-100 pb-3 md:hidden">
            <span className="text-xl font-bold tracking-[-0.04em] text-emerald-600">viechub</span>
            <button type="button" aria-label={t("close", "Đóng")} className="px-2 text-xl text-gray-500" onClick={() => setCollapseShow("hidden")}>
              <i className="fas fa-times"></i>
            </button>
          </div>

          {isLocked && (
            <p className="mx-2 mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
              <i className="fas fa-lock mr-1.5"></i>
              {t("complete_profile_first", "Cần tham gia công ty")}
            </p>
          )}

          <ul className={`flex flex-col gap-1 ${blocked ? "pointer-events-none select-none opacity-50" : ""}`} aria-disabled={blocked || undefined}>
            {menu.map((item) => {
              const active = isActive(item);
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    aria-current={active ? "page" : undefined}
                    onClick={(e) => {
                      if (blocked) e.preventDefault();
                      else setCollapseShow("hidden");
                    }}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                      active ? "bg-emerald-50 text-emerald-700" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    <i className={`fas ${item.icon} w-4 text-center text-sm ${active ? "text-emerald-600" : "text-gray-400"}`}></i>
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </nav>
  );
}
