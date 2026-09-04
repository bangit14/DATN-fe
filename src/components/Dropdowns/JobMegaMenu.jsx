import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

const MENU_CATEGORIES = [
  { id: "skills", label: "Việc làm IT theo kỹ năng" },
  { id: "specialties", label: "Việc làm IT theo chuyên môn" },
  { id: "levels", label: "Việc làm IT theo cấp bậc / vị trí" },
  { id: "industries", label: "Việc làm IT theo lĩnh vực" },
  { id: "locations", label: "Việc làm IT theo thành phố" },
  { id: "companies", label: "Việc làm IT theo công ty" },
];

const MENU_DATA = {
  skills: [
    "Java", "MySQL", "Database", "UI-UX",
    "PHP", "Tester", ".NET", "Project Manager",
    "JavaScript", "English", "Business Analyst", "OOP",
    "HTML5", "Ruby", "Linux", "Oracle",
    "Manager", "Python", "Team Leader", "MVC",
    "SQL", "Mobile Apps", "NodeJS", "ReactJS",
    "Android", "Ruby on Rails", "System Engineer", "Embedded",
    "iOS", "QA QC", "Designer", "J2EE",
    "Spring Boot", "VueJS", "Docker", "AWS",
    "Flutter", "Golang", "Kotlin", "TypeScript"
  ],
  specialties: [
    "Frontend Developer", "Backend Developer", "Fullstack Developer", "Mobile Developer",
    "DevOps Engineer", "QA / QC Tester", "Data Engineer", "Data Analyst",
    "AI / Machine Learning", "System Administrator", "Solution Architect", "UI / UX Designer",
    "Embedded Software", "Security Engineer", "Product Owner", "Scrum Master",
    "Game Developer", "Blockchain Engineer", "Cloud Architect", "Technical Lead"
  ],
  levels: [
    "Thực tập sinh (Intern)", "Mới tốt nghiệp (Fresher)", "Junior Developer", "Middle Developer",
    "Senior Developer", "Trưởng nhóm (Tech Lead)", "Quản lý dự án (PM)", "Trưởng phòng IT",
    "Giám đốc công nghệ (CTO)", "Kiến trúc sư hệ thống", "Chuyên viên tư vấn", "Giám đốc kỹ thuật"
  ],
  industries: [
    "Sản phẩm phần mềm (Product)", "Gia công phần mềm (Outsourcing)", "Ngân hàng / Tài chính / Fintech", "Thương mại điện tử (E-commerce)",
    "Trò chơi điện tử (Gaming)", "Viễn thông (Telecom)", "Giáo dục trực tuyến (Edtech)", "Y tế (Healthtech)",
    "Bất động sản (Proptech)", "Logistics & Vận tải", "Bảo hiểm (Insurtech)", "Trí tuệ nhân tạo (AI & Big Data)"
  ],
  locations: [
    "Hà Nội", "TP. Hồ Chí Minh", "Đà Nẵng", "Cần Thơ",
    "Hải Phòng", "Bình Dương", "Đồng Nai", "Huế",
    "Remote (Làm từ xa)", "Hybrid (Linh hoạt)", "Onsite", "Toàn quốc"
  ],
  companies: [
    "Top 100 công ty IT hàng đầu", "Công ty Product công nghệ", "Doanh nghiệp IT Outsourcing", "Tập đoàn Đa quốc gia",
    "Doanh nghiệp Nhật Bản", "Doanh nghiệp Mỹ / Châu Âu", "Doanh nghiệp Hàn Quốc", "Công ty Khởi nghiệp (Startup)"
  ]
};

export default function JobMegaMenu() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState("skills");
  const containerRef = useRef(null);
  const timeoutRef = useRef(null);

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
      if (item.includes("Remote")) {
        searchParam = `workMode=REMOTE`;
      } else if (item.includes("Hybrid")) {
        searchParam = `workMode=HYBRID`;
      } else {
        searchParam = `location=${encodeURIComponent(item.split(" ")[0])}`;
      }
    } else if (category === "companies") {
      navigate(`/companies`);
      return;
    } else {
      searchParam = `keyword=${encodeURIComponent(item)}`;
    }
    navigate(`/jobs?${searchParam}`);
  };

  const handleViewAll = () => {
    setIsOpen(false);
    navigate("/jobs");
  };

  const items = MENU_DATA[activeCategory] || [];
  const isActiveNav = location.pathname === "/jobs" || location.pathname.startsWith("/jobs/");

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
        className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-1.5 cursor-pointer outline-none ${
          isOpen || isActiveNav
            ? "text-emerald-600 bg-emerald-50 font-semibold"
            : "text-gray-600 hover:text-emerald-600 hover:bg-gray-50"
        }`}
      >
        <i className="fas fa-briefcase text-xs opacity-70"></i>
        <span>{t("jobs_nav", "Việc làm IT")}</span>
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
                {MENU_CATEGORIES.map((cat) => {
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
                  <span>Xem tất cả</span>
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
