import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ALL_SPECIALTIES_DATA, ALL_LEVELS_DATA, ALL_INDUSTRIES_DATA, ALL_LOCATIONS_DATA } from "constants/jobDirectoryData";

const getMenuCategories = (t) => [
  { id: "skills", label: t("mega_menu_skills", "Việc làm theo kỹ năng") },
  { id: "specialties", label: t("mega_menu_specialties", "Việc làm theo chuyên môn") },
  { id: "levels", label: t("mega_menu_levels", "Việc làm theo cấp bậc / vị trí") },
  { id: "industries", label: t("mega_menu_industries", "Việc làm theo ngành nghề") },
  { id: "locations", label: t("mega_menu_locations", "Việc làm theo thành phố") },
  { id: "companies", label: t("mega_menu_companies", "Việc làm theo công ty") },
];

// The menu shows a short pick from the directory data; "Xem tất cả" opens the full directory.
const getMenuData = (isEn) => ({
  skills: ["Kế toán tổng hợp", "Microsoft Excel", "Digital Marketing", "Bán hàng B2B", "Tuyển dụng", "AutoCAD", "Xuất nhập khẩu",
    "Thiết kế đồ hoạ", "Điều dưỡng", "IELTS", "Chăm sóc khách hàng", "Soạn thảo hợp đồng", "Quản lý kho", "Lễ tân khách sạn",
    "Content Marketing", "Telesales", "Revit", "PLC", "Dược lâm sàng", "Barista", "Tiếng Nhật", "Java", "SQL", "Power BI"],
  specialties: ALL_SPECIALTIES_DATA.flatMap((c) => c.items.slice(0, 2)),
  levels: ALL_LEVELS_DATA.slice(0, 12),
  industries: ALL_INDUSTRIES_DATA.slice(0, 16).map((i) => (isEn ? i.nameEn : i.nameVi)),
  locations: ALL_LOCATIONS_DATA.slice(0, 12).map((l) => (isEn ? l.nameEn : l.nameVi)),
  companies: isEn
    ? ["Foreign-invested companies", "Vietnamese enterprises", "Startups", "Japanese companies", "Korean companies", "US / European companies", "State-owned enterprises", "Non-profits"]
    : ["Doanh nghiệp FDI", "Doanh nghiệp Việt Nam", "Công ty khởi nghiệp", "Doanh nghiệp Nhật Bản", "Doanh nghiệp Hàn Quốc", "Doanh nghiệp Mỹ / châu Âu", "Doanh nghiệp nhà nước", "Tổ chức phi lợi nhuận"],
});

export default function JobMegaMenu() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState("skills");
  const containerRef = useRef(null);
  const timeoutRef = useRef(null);

  const isEn = (i18n.resolvedLanguage || i18n.language || "vi").startsWith("en");

  // Close when route changes
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  // Handle mouse enter with slight delay avoidance
  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 200);
  };

  const handleItemClick = (category, item) => {
    setIsOpen(false);
    let searchParam = "";
    if (category === "skills") {
      searchParam = `skill=${encodeURIComponent(item)}`;
    } else if (category === "locations") {
      if (item.toLowerCase().includes("remote")) {
        searchParam = `workMode=REMOTE`;
      } else if (item.toLowerCase().includes("hybrid")) {
        searchParam = `workMode=HYBRID`;
      } else {
        const loc = item.includes("Hanoi") || item.includes("Hà Nội") ? t("job_mega_menu_001", "Hà Nội")
          : item.includes("Ho Chi Minh") || item.includes("Hồ Chí Minh") ? t("job_mega_menu_002", "Hồ Chí Minh")
          : item.includes("Da Nang") || item.includes("Đà Nẵng") ? t("job_mega_menu_003", "Đà Nẵng")
          : item.split(" ")[0];
        searchParam = `location=${encodeURIComponent(loc)}`;
      }
    } else if (category === "companies") {
      navigate(`/companies?search=${encodeURIComponent(item)}`);
      return;
    } else {
      searchParam = `keyword=${encodeURIComponent(item)}`;
    }
    navigate(`/jobs?${searchParam}`);
  };

  const handleViewAll = () => {
    setIsOpen(false);
    navigate(`/job-directory/${activeCategory}`);
  };

  const menuData = getMenuData(isEn);
  const items = menuData[activeCategory] || [];
  const isActiveNav = location.pathname === "/jobs" || location.pathname.startsWith("/jobs/") || location.pathname.startsWith("/job-directory");

  return (
    <div 
      className="relative"
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
          isOpen || isActiveNav
            ? "text-emerald-600 bg-emerald-50 font-semibold"
            : "text-gray-800 hover:text-emerald-700 hover:bg-gray-50"
        }`}
      >
        <i className="fas fa-briefcase text-xs opacity-70"></i>
        <span>{t("jobs_nav", "Việc làm")}</span>
        <i className={`fas fa-chevron-down text-[10px] ml-0.5 transition-transform duration-200 ${isOpen ? "rotate-180 text-emerald-600" : "text-gray-400"}`}></i>
      </button>

      {/* Mega Menu Dropdown */}
      {isOpen && (
        <div 
          className="absolute left-0 top-full pt-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150"
          style={{ width: "880px", maxWidth: "92vw" }}
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden flex flex-row">
            
            {/* Cột trái: Phân loại danh mục */}
            <div className="w-64 bg-gray-50/70 border-r border-gray-100 py-3 flex-shrink-0">
              <div className="flex flex-col gap-0.5">
                {getMenuCategories(t).map((cat) => {
                  const isSelected = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onMouseEnter={() => setActiveCategory(cat.id)}
                      onClick={() => setActiveCategory(cat.id)}
                      className={`w-full px-5 py-3 text-left text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                        isSelected
                          ? "bg-red-50 text-red-600 font-bold border-l-4 border-red-500 shadow-xs"
                          : "text-gray-700 hover:bg-white hover:text-gray-900 border-l-4 border-transparent"
                      }`}
                    >
                      <span>{cat.label}</span>
                      <i className={`fas fa-chevron-right text-[10px] transition-transform ${isSelected ? "text-red-500 translate-x-0.5" : "text-gray-300"}`}></i>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Cột phải: Ma trận dữ liệu 4 cột */}
            <div className="flex-1 p-6 flex flex-col justify-between bg-white min-h-[380px]">
              <div>
                <div className="grid grid-cols-4 gap-x-6 gap-y-3.5">
                  {items.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleItemClick(activeCategory, item)}
                      className="text-left text-xs font-medium text-gray-700 hover:text-red-600 hover:font-semibold transition-colors truncate py-1 cursor-pointer"
                      title={item}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bottom Footer: Xem tất cả */}
              <div className="pt-4 mt-4 border-t border-gray-100 flex justify-center">
                <button
                  type="button"
                  onClick={handleViewAll}
                  className="text-xs font-bold text-gray-800 hover:text-red-600 transition-colors inline-flex items-center gap-1.5 cursor-pointer py-1 px-3 rounded-lg hover:bg-gray-50"
                >
                  <span>{t("view_all", "Xem tất cả")}</span>
                  <i className="fas fa-chevron-right text-[10px]"></i>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
