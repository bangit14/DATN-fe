import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import profileService from "services/profileService";
import EmptyState from "components/common/EmptyState";
import { ALL_INDUSTRIES_DATA } from "constants/jobDirectoryData";

const INDUSTRIES = ["Tất cả ngành nghề", ...ALL_INDUSTRIES_DATA.map((i) => i.nameVi)];

const CITIES = ["Tất cả địa điểm", "Hà Nội", "TP. Hồ Chí Minh", "Đà Nẵng", "Cần Thơ"];

export default function CompanyList() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const isEn = (i18n.resolvedLanguage || i18n.language || "vi").startsWith("en");

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
  const [selectedIndustry, setSelectedIndustry] = useState(searchParams.get("industry") || t("company_list_001", "Tất cả ngành nghề"));
  const [selectedCity, setSelectedCity] = useState("Tất cả địa điểm");
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 6;

  // Load companies from BE API
  useEffect(() => {
    const fetchCompanies = async () => {
      setLoading(true);
      setLoadError(false);
      try {
        const data = await profileService.getAllCompanies();
        const list = Array.isArray(data) ? data : (data?.content || data?.data || []);
        setCompanies(list);
      } catch (error) {
        console.error("Error loading companies:", error);
        setCompanies([]);
        setLoadError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchCompanies();
  }, []);

  // Filter companies
  const filteredCompanies = useMemo(() => {
    let result = companies;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      result = result.filter((c) =>
        (c.name || "").toLowerCase().includes(q) ||
        (c.address || "").toLowerCase().includes(q) ||
        (c.industry || "").toLowerCase().includes(q)
      );
    }
    if (selectedIndustry && selectedIndustry !== "Tất cả ngành nghề" && selectedIndustry !== "All Industries") {
      result = result.filter((c) => (c.industry || "").toLowerCase().includes(selectedIndustry.toLowerCase()));
    }
    if (selectedCity && selectedCity !== "Tất cả địa điểm" && selectedCity !== "All Locations") {
      result = result.filter((c) => (c.address || c.city || "").toLowerCase().includes(selectedCity.toLowerCase()));
    }
    return result;
  }, [searchTerm, selectedIndustry, selectedCity, companies]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredCompanies.length / PAGE_SIZE) || 1;
  const paginatedCompanies = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredCompanies.slice(start, start + PAGE_SIZE);
  }, [filteredCompanies, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedIndustry, selectedCity]);

  return (
    <div className="bg-slate-50 min-h-screen pt-4 pb-20 text-gray-800">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-gray-900 text-white py-12 mb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-4 py-1.5 rounded-full text-xs font-semibold mb-4">
            <i className="fas fa-building"></i>
            <span>{isEn ? "Hiring companies" : "Doanh nghiệp đang tuyển"}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">
            {isEn ? "Discover Top " : "Khám phá các "}<span className="text-emerald-400">{isEn ? "Companies" : "Công ty"}</span>{isEn ? " in Vietnam" : " hàng đầu"}
          </h1>
          <p className="text-sm text-gray-300 max-w-2xl mx-auto font-light mb-8">
            {isEn
              ? "See who is hiring, what they do and where, across every industry."
              : "Xem doanh nghiệp nào đang tuyển, họ làm gì và ở đâu, trong mọi ngành nghề."}
          </p>

          {/* Search Box */}
          <div className="bg-white rounded-2xl p-2.5 shadow-xl max-w-4xl mx-auto flex flex-col md:flex-row gap-2">
            <div className="flex-1 flex items-center bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-100 focus-within:border-emerald-500 focus-within:bg-white transition-all">
              <i className="fas fa-search text-gray-400 mr-3 text-sm"></i>
              <input
                type="text"
                placeholder={isEn ? "Search company name, industry, keyword..." : "Nhập tên công ty, ngành nghề, từ khóa..."}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-transparent border-none outline-none text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 font-medium"
              />
              {searchTerm && (
                <button type="button" onClick={() => setSearchTerm("")} className="text-gray-400 hover:text-gray-600 text-xs">
                  <i className="fas fa-times"></i>
                </button>
              )}
            </div>

            <div className="md:w-56 flex items-center bg-gray-50 px-3 py-2 rounded-xl border border-gray-100">
              <i className="fas fa-industry text-gray-400 mr-2 text-xs"></i>
              <select
                value={selectedIndustry}
                onChange={(e) => setSelectedIndustry(e.target.value)}
                className="w-full bg-transparent border-none outline-none text-xs sm:text-sm text-gray-800 font-medium cursor-pointer"
              >
                {INDUSTRIES.map((ind) => (
                  <option key={ind} value={ind}>{ind}</option>
                ))}
              </select>
            </div>

            <div className="md:w-48 flex items-center bg-gray-50 px-3 py-2 rounded-xl border border-gray-100">
              <i className="fas fa-map-marker-alt text-gray-400 mr-2 text-xs"></i>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full bg-transparent border-none outline-none text-xs sm:text-sm text-gray-800 font-medium cursor-pointer"
              >
                {CITIES.map((city) => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>
          </div>

        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Results Counter & Breadcrumb */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-gray-200">
          <p className="text-xs sm:text-sm font-bold text-gray-600">
            {isEn ? "Showing " : "Hiển thị "}
            <span className="text-emerald-600 font-extrabold">{filteredCompanies.length}</span>
            {isEn ? " companies matching filters" : " công ty"}
          </p>

          <Link
            to="/job-directory/companies"
            className="text-xs font-bold text-red-600 hover:underline flex items-center gap-1.5"
          >
            <i className="fas fa-list-ul"></i>
            <span>{isEn ? "View alphabetical directory A-Z" : "Xem danh bạ công ty theo bảng chữ cái A-Z"}</span>
          </Link>
        </div>

        {/* Company Cards Grid */}
        {loading ? (
          <div className="py-20 text-center text-gray-400 bg-white rounded-2xl border border-gray-200">
            <i className="fas fa-circle-notch fa-spin text-3xl text-emerald-600 mb-3"></i>
            <p className="text-sm font-medium">{isEn ? "Loading companies..." : "Đang tải danh sách doanh nghiệp..."}</p>
          </div>
        ) : loadError && companies.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-2xl border border-gray-200">
            <p className="text-sm text-gray-600 mb-4">{isEn ? "Could not load companies. Please try again." : "Không thể tải danh sách doanh nghiệp. Vui lòng thử lại."}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-lg cursor-pointer"
            >
              {isEn ? "Retry" : "Thử lại"}
            </button>
          </div>
        ) : paginatedCompanies.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedCompanies.map((comp) => {
              const openJobs = comp.openJobsCount;

              return (
                <div
                  key={comp.id || comp.name}
                  className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-xs hover:shadow-md hover:border-emerald-500 transition-all flex flex-col justify-between group"
                >
                  <div>
                    {/* Card Top: Logo & Basic Info */}
                    <div className="flex items-start gap-4 mb-4">
                      {comp.logoUrl || comp.logo ? (
                        <img
                          src={comp.logoUrl || comp.logo}
                          alt={comp.name}
                          className="w-14 h-14 rounded-xl object-contain p-1 bg-white border border-gray-100 shadow-xs flex-shrink-0"
                          onError={(e) => {
                            e.target.style.display = "none";
                            e.target.nextSibling.style.display = "flex";
                          }}
                          onLoad={(e) => {
                            // site icons under 32px blur when scaled up: show the initial instead
                            if (e.target.naturalWidth < 32) {
                              e.target.style.display = "none";
                              e.target.nextSibling.style.display = "flex";
                            }
                          }}
                        />
                      ) : null}
                      <div
                        className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white font-extrabold text-xl flex items-center justify-center shadow-xs flex-shrink-0"
                        style={{ display: comp.logoUrl || comp.logo ? "none" : "flex" }}
                      >
                        {(comp.name || "C").charAt(0).toUpperCase()}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-base font-bold text-gray-900 group-hover:text-emerald-600 transition-colors truncate" title={comp.name}>
                            {comp.name}
                          </h3>
                          <i className="fas fa-check-circle text-emerald-500 text-xs flex-shrink-0" title={t("company_list_002", "Doanh nghiệp xác thực")}></i>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5 truncate">
                          {comp.industry || (isEn ? "Industry not set" : "Chưa cập nhật ngành")}
                        </p>
                        {comp.size && <p className="text-xs text-gray-500 mt-1">{comp.size}</p>}
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-gray-600 line-clamp-2 mb-4 leading-relaxed">
                      {comp.description || comp.address || (isEn ? "No description yet." : "Doanh nghiệp chưa cập nhật mô tả.")}
                    </p>

                  </div>

                  {/* Card Bottom: Location & Action Button */}
                  <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs text-gray-500 truncate">
                      <i className="fas fa-map-marker-alt text-gray-400 text-[11px]"></i>
                      <span className="truncate">{comp.address?.split(",")[0] || comp.city || t("company_list_003", "Việt Nam")}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate(`/jobs?keyword=${encodeURIComponent(comp.name)}`)}
                      className="bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <span>{openJobs != null ? t("company_list_004", "{{v0}} việc làm", { v0: openJobs }) : (isEn ? "View jobs" : "Xem việc làm")}</span>
                      <i className="fas fa-arrow-right text-[10px]"></i>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon="fas fa-building"
            title={isEn ? "No companies found" : "Không tìm thấy công ty nào"}
            description={isEn ? "Try adjusting your search keywords or filters." : "Hãy thử nhập từ khóa khác để tìm kiếm doanh nghiệp mong muốn."}
            actionText={isEn ? "View all companies" : "Xem tất cả công ty"}
            onAction={() => {
              setSearchTerm("");
              setSelectedIndustry("Tất cả ngành nghề");
              setSelectedCity("Tất cả địa điểm");
            }}
          />
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="mt-12 pt-6 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs font-semibold text-gray-500">
              {isEn ? "Page" : "Trang"}{" "}
              <strong className="text-gray-900">{currentPage}</strong>{" "}
              {isEn ? "of" : "trên"}{" "}
              <strong className="text-gray-900">{totalPages}</strong>
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => {
                  setCurrentPage(1);
                  window.scrollTo({ top: 200, behavior: "smooth" });
                }}
                className={`w-8 h-8 rounded-lg text-xs font-bold flex items-center justify-center transition-all cursor-pointer ${
                  currentPage === 1 ? "text-gray-300 cursor-not-allowed bg-gray-100" : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
                }`}
              >
                <i className="fas fa-angle-double-left"></i>
              </button>

              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => {
                  setCurrentPage((p) => Math.max(p - 1, 1));
                  window.scrollTo({ top: 200, behavior: "smooth" });
                }}
                className={`px-3 h-8 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                  currentPage === 1 ? "text-gray-300 cursor-not-allowed bg-gray-100" : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
                }`}
              >
                <i className="fas fa-chevron-left text-[10px]"></i>
                <span className="hidden sm:inline">{isEn ? "Prev" : "Trước"}</span>
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                const isActive = p === currentPage;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      setCurrentPage(p);
                      window.scrollTo({ top: 200, behavior: "smooth" });
                    }}
                    className={`w-8 h-8 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      isActive ? "bg-emerald-600 text-white shadow-xs font-extrabold" : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    {p}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => {
                  setCurrentPage((p) => Math.min(p + 1, totalPages));
                  window.scrollTo({ top: 200, behavior: "smooth" });
                }}
                className={`px-3 h-8 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                  currentPage === totalPages ? "text-gray-300 cursor-not-allowed bg-gray-100" : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
                }`}
              >
                <span className="hidden sm:inline">{isEn ? "Next" : "Sau"}</span>
                <i className="fas fa-chevron-right text-[10px]"></i>
              </button>

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => {
                  setCurrentPage(totalPages);
                  window.scrollTo({ top: 200, behavior: "smooth" });
                }}
                className={`w-8 h-8 rounded-lg text-xs font-bold flex items-center justify-center transition-all cursor-pointer ${
                  currentPage === totalPages ? "text-gray-300 cursor-not-allowed bg-gray-100" : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
                }`}
              >
                <i className="fas fa-angle-double-right"></i>
              </button>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}