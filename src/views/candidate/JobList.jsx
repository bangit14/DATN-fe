import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "context/AuthContext";

// Import Services
import jobService from "services/jobService";
import profileService from "services/profileService";
import matchingService from "services/matchingService";
import cvService from "services/cvService";

import JobCard from "components/Cards/JobCard";
import EmptyState from "components/common/EmptyState";
import JobAdvancedFilterModal, { createJobCondition } from "components/Modals/JobAdvancedFilterModal";

const POPULAR_SKILLS = [
  "Kế toán tổng hợp", "Microsoft Excel", "Digital Marketing", "Bán hàng B2B", "Tuyển dụng", "Xuất nhập khẩu", "Thiết kế đồ hoạ", "AutoCAD", "Chăm sóc khách hàng", "Tiếng Anh", "Java"
];

const CITIES = ["Hà Nội", "Hồ Chí Minh", "Đà Nẵng", "Cần Thơ", "Remote"];

const LEVELS = [
  { label: "Tất cả cấp bậc", key: "jl_all_levels", value: "" },
  { label: "Intern / Thực tập", key: "jl_level_intern", value: "INTERN" },
  { label: "Fresher / Mới tốt nghiệp", key: "jl_level_fresher", value: "FRESHER" },
  { label: "Junior", value: "JUNIOR" },
  { label: "Middle", value: "MIDDLE" },
  { label: "Senior", value: "SENIOR" },
];

export default function JobList() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  // Filters State
  const [keyword, setKeyword] = useState(searchParams.get("keyword") || "");
  const [selectedCity, setSelectedCity] = useState(searchParams.get("city") || "");
  const [selectedWorkMode, setSelectedWorkMode] = useState(searchParams.get("workMode") || "ALL");
  const [selectedLevel, setSelectedLevel] = useState(searchParams.get("level") || "");
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [isAiMatching, setIsAiMatching] = useState(false);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [advancedGroups, setAdvancedGroups] = useState([]);
  const [filterRevision, setFilterRevision] = useState(0);

  // Data State
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const PAGE_SIZE = 9;

  // Toggle skill in filter
  const toggleSkill = (skill) => {
    if (selectedSkills.includes(skill)) {
      setSelectedSkills(selectedSkills.filter((s) => s !== skill));
    } else {
      setSelectedSkills([...selectedSkills, skill]);
    }
  };

  const clearFilters = () => {
    setKeyword("");
    setSelectedCity("");
    setSelectedWorkMode("ALL");
    setSelectedLevel("");
    setSelectedSkills([]);
    setIsAiMatching(false);
    setAdvancedGroups([]);
    setFilterRevision((revision) => revision + 1);
  };

  const handleAdvancedApply = (groups) => {
    const conditions = groups.flatMap((group) => group).filter((condition) => condition.value?.trim());
    const valuesFor = (field) => conditions
      .filter((condition) => condition.field === field)
      .map((condition) => condition.value.trim());

    const keywordValues = [...valuesFor("keyword"), ...valuesFor("company")];
    const locationValue = valuesFor("location")[0] || "";
    const workModeValue = valuesFor("workMode")[0] || "ALL";
    const levelValue = valuesFor("level")[0] || "";
    const skillValues = [...new Set(valuesFor("skill"))];

    setKeyword(keywordValues.join(" "));
    setSelectedCity(locationValue);
    setSelectedWorkMode(workModeValue);
    setSelectedLevel(levelValue);
    setSelectedSkills(skillValues);
    setAdvancedGroups(groups);
    setIsAdvancedOpen(false);
    setFilterRevision((revision) => revision + 1);
  };

  const fetchJobs = async (targetPage = 0) => {
    setLoading(true);
    setLoadError(false);
    try {
      if (isAiMatching && (user?.role === "CANDIDATE" || user?.role === "STUDENT")) {
        // AI Matching Flow
        const myCVs = await cvService.getMyCVs();
        if (myCVs && myCVs.length > 0) {
          const defaultCV = myCVs.find((cv) => cv.default) || myCVs[0];
          const matchResults = await matchingService.findMyJobs(defaultCV.id, {});
          if (matchResults && Array.isArray(matchResults)) {
            const sortedMatches = matchResults.sort((a, b) => b.score - a.score);
            const slice = sortedMatches.slice(targetPage * PAGE_SIZE, (targetPage + 1) * PAGE_SIZE);
            
            const detailedJobs = await Promise.all(
              slice.map(async (m) => {
                try {
                  const targetJobId = m.jobId || m.internshipPostId;
                  const j = await jobService.getJobDetail(targetJobId);
                  return { ...j, matchScore: m.score, matchedSkills: m.matchedSkills };
                } catch {
                  return null;
                }
              })
            );
            setJobs(detailedJobs.filter(Boolean));
            setTotalPages(Math.ceil(sortedMatches.length / PAGE_SIZE));
            setTotalElements(sortedMatches.length);
            setPage(targetPage);
            setLoading(false);
            return;
          }
        }
      }

      // Normal Search Flow
      const skillParam = selectedSkills.join(",");
      const searchKeyword = keyword || skillParam;

      const data = await jobService.searchJobs(
        searchKeyword,
        selectedWorkMode,
        selectedCity,
        "",
        "",
        targetPage,
        PAGE_SIZE,
        selectedLevel
      );

      if (data && data.content) {
        const rawJobs = data.content;
        const uniqueCompanyIds = [...new Set(rawJobs.map((j) => j.companyId).filter(Boolean))];

        const companyInfos = await Promise.all(
          uniqueCompanyIds.map(async (id) => {
            try {
              const res = await profileService.getCompanyById(id);
              return { id, data: res };
            } catch {
              return { id, data: null };
            }
          })
        );

        const companyMap = {};
        companyInfos.forEach((item) => {
          if (item.data) companyMap[item.id] = item.data;
        });

        const enrichedJobs = rawJobs.map((job) => {
          if (job.companyId && companyMap[job.companyId]) {
            const comp = companyMap[job.companyId];
            return {
              ...job,
              companyName: comp.name,
              companyLogo: comp.logoUrl,
            };
          }
          return {
            ...job,
            companyName: job.companyName || t("unknown_company", "Doanh nghiệp"),
          };
        });

        setJobs(enrichedJobs);
        setTotalPages(data.totalPages || 0);
        setTotalElements(data.totalElements || 0);
        setPage(targetPage);
      } else {
        setJobs([]);
        setTotalElements(0);
      }
    } catch (err) {
      console.error("Error fetching jobs:", err);
      setJobs([]);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const kw = searchParams.get("keyword") || "";
    const sk = searchParams.get("skill");
    const loc = searchParams.get("location") || searchParams.get("city") || "";
    const wm = searchParams.get("workMode") || "ALL";
    const lvl = searchParams.get("level") || "";

    if (kw) setKeyword(kw);
    if (sk) {
      const skillsArr = sk.split(",").map((s) => s.trim()).filter(Boolean);
      setSelectedSkills(skillsArr);
      if (!kw) setKeyword(sk);
    }
    if (loc) setSelectedCity(loc);
    if (wm) setSelectedWorkMode(wm);
    if (lvl) setSelectedLevel(lvl);
  }, [searchParams]);

  useEffect(() => {
    fetchJobs(0);
  }, [selectedCity, selectedWorkMode, selectedLevel, selectedSkills, isAiMatching, filterRevision]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs(0);
  };

  return (
    <div className="bg-slate-50 min-h-screen pt-20 pb-16">
      
      {/* Top Search Banner */}
      <div className="bg-white border-b border-gray-200 py-6 mb-8 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 flex items-center bg-gray-50 border border-gray-200 px-4 py-2.5 rounded-xl focus-within:border-emerald-500 focus-within:bg-white transition-all">
              <i className="fas fa-search text-gray-400 mr-3 text-sm"></i>
              <input
                type="text"
                placeholder={t("jl_search_placeholder", "Tìm việc làm theo chức danh, kỹ năng, công ty...")}
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="w-full bg-transparent border-none outline-none text-sm text-gray-800 placeholder:text-gray-400 font-medium"
              />
            </div>

            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm px-6 py-2.5 rounded-xl shadow-sm hover:shadow transition-all flex items-center justify-center gap-2"
            >
              <i className="fas fa-search text-xs"></i>
              <span>{t("jl_search", "Tìm kiếm")}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsAdvancedOpen(true)}
              className="flex items-center justify-center gap-2 rounded-xl border border-emerald-600 bg-white px-5 py-2.5 text-sm font-semibold text-emerald-700 shadow-sm transition-all hover:bg-emerald-50"
            >
              <i className="fas fa-sliders-h text-xs"></i>
              <span>{t("jl_advanced_filter", "Lọc nâng cao")}</span>
              {advancedGroups.length > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1.5 text-xs text-white">
                  {advancedGroups.flatMap((group) => group).filter((condition) => condition.value?.trim()).length}
                </span>
              )}
            </button>

            {(user?.role === "CANDIDATE" || user?.role === "STUDENT") && (
              <button
                type="button"
                onClick={() => setIsAiMatching(!isAiMatching)}
                className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                  isAiMatching
                    ? "bg-amber-500 text-white shadow-md shadow-amber-500/20"
                    : "bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"
                }`}
              >
                <i className="fas fa-magic text-xs"></i>
                <span>{t("jl_suggest_by_cv", "Gợi ý theo CV (AI)")}</span>
              </button>
            )}
          </form>
        </div>
      </div>

      {/* Main Layout: Filters Sidebar Left + Job Results Right */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          
          {/* Left Filter Sidebar */}
          <aside className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <i className="fas fa-sliders-h text-emerald-600"></i>
                {t("jl_filters", "Bộ lọc tìm kiếm")}
              </h3>
              <button
                onClick={clearFilters}
                className="text-xs text-gray-400 hover:text-red-500 transition-colors"
              >
                {t("jl_clear_all", "Xóa tất cả")}
              </button>
            </div>

            {/* City Filter */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-600 block">{t("jl_location", "Địa điểm")}</label>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                <label className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer hover:text-emerald-600">
                  <input
                    type="radio"
                    name="city"
                    checked={selectedCity === ""}
                    onChange={() => setSelectedCity("")}
                    className="accent-emerald-600"
                  />
                  <span>{t("jl_all_locations", "Tất cả địa điểm")}</span>
                </label>
                {CITIES.map((city) => (
                  <label key={city} className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer hover:text-emerald-600">
                    <input
                      type="radio"
                      name="city"
                      checked={selectedCity === city}
                      onChange={() => setSelectedCity(city)}
                      className="accent-emerald-600"
                    />
                    <span>{city}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Work Mode Filter */}
            <div className="space-y-2 pt-3 border-t border-gray-100">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-600 block">{t("jl_work_mode", "Hình thức làm việc")}</label>
              <div className="space-y-1.5">
                {[
                  { label: t("jl_all", "Tất cả"), value: "ALL" },
                  { label: t("jl_mode_onsite", "On-site (Tại văn phòng)"), value: "ONSITE" },
                  { label: t("jl_mode_remote", "Remote (Từ xa)"), value: "REMOTE" },
                  { label: t("jl_mode_hybrid", "Hybrid (Linh hoạt)"), value: "HYBRID" },
                ].map((mode) => (
                  <label key={mode.value} className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer hover:text-emerald-600">
                    <input
                      type="radio"
                      name="workMode"
                      checked={selectedWorkMode === mode.value}
                      onChange={() => setSelectedWorkMode(mode.value)}
                      className="accent-emerald-600"
                    />
                    <span>{mode.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Level / Experience Filter */}
            <div className="space-y-2 pt-3 border-t border-gray-100">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-600 block">{t("jl_level", "Cấp bậc")}</label>
              <div className="space-y-1.5">
                {LEVELS.map((lvl) => (
                  <label key={lvl.value} className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer hover:text-emerald-600">
                    <input
                      type="radio"
                      name="level"
                      checked={selectedLevel === lvl.value}
                      onChange={() => setSelectedLevel(lvl.value)}
                      className="accent-emerald-600"
                    />
                    <span>{lvl.key ? t(lvl.key, lvl.label) : lvl.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Popular Skills Tags */}
            <div className="space-y-2 pt-3 border-t border-gray-100">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-600 block">{t("jl_skills", "Kỹ năng công nghệ")}</label>
              <div className="flex flex-wrap gap-1.5">
                {POPULAR_SKILLS.map((skill) => {
                  const isSelected = selectedSkills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className={`text-xs px-2.5 py-1 rounded-md font-medium transition-all ${
                        isSelected
                          ? "bg-emerald-600 text-white shadow-sm"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>

          </aside>

          {/* Right Job Results List */}
          <main className="lg:col-span-3 space-y-6">
            
            {/* Header info */}
            <div className="flex items-center justify-between bg-white px-5 py-3.5 rounded-xl border border-gray-200 shadow-sm">
              <span className="text-xs font-bold text-gray-700">
                {t("jl_found_prefix", "Tìm thấy")} <span className="text-emerald-600 font-extrabold">{totalElements}</span> {t("jl_found_suffix", "việc làm phù hợp")}
              </span>
              {isAiMatching && (
                <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200 flex items-center gap-1">
                  <i className="fas fa-bolt text-amber-500"></i> {t("jl_sorted_by_match", "Đang ưu tiên xếp theo độ khớp CV")}
                </span>
              )}
            </div>

            {/* Grid Jobs */}
            {loading ? (
              <div className="py-20 text-center text-gray-400 bg-white rounded-2xl border border-gray-200">
                <i className="fas fa-circle-notch fa-spin text-3xl text-emerald-600 mb-3"></i>
                <p className="text-sm font-medium">{t("jl_loading", "Đang tìm kiếm cơ hội việc làm tốt nhất...")}</p>
              </div>
            ) : loadError ? (
              <div className="py-16 text-center bg-white rounded-2xl border border-gray-200">
                <p className="text-sm text-gray-600 mb-4">{t("jl_load_error", "Không thể tải danh sách việc làm. Vui lòng thử lại.")}</p>
                <button
                  type="button"
                  onClick={() => fetchJobs(page)}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-lg cursor-pointer"
                >
                  {t("jl_retry", "Thử lại")}
                </button>
              </div>
            ) : jobs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {jobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon="fas fa-search"
                title={t("jl_empty_title", "Không tìm thấy việc làm phù hợp")}
                description={t("jl_empty_desc", "Hãy thử bỏ bớt bộ lọc hoặc tìm kiếm với từ khóa kỹ năng khác.")}
                actionText={t("jl_clear_filters", "Xóa tất cả bộ lọc")}
                onAction={clearFilters}
              />
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="pt-6 flex justify-center items-center gap-2">
                <button
                  disabled={page === 0}
                  onClick={() => {
                    setPage(page - 1);
                    fetchJobs(page - 1);
                    window.scrollTo({ top: 120, behavior: "smooth" });
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                    page === 0
                      ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                      : "bg-white text-emerald-600 border border-gray-200 hover:bg-emerald-50"
                  }`}
                >
                  <i className="fas fa-chevron-left mr-1"></i> {t("jl_prev_page", "Trang trước")}
                </button>

                <span className="text-xs font-bold text-gray-700 px-3">
                  {t("jl_page_of", "Trang {{page}} / {{total}}", { page: page + 1, total: totalPages })}
                </span>

                <button
                  disabled={page >= totalPages - 1}
                  onClick={() => {
                    setPage(page + 1);
                    fetchJobs(page + 1);
                    window.scrollTo({ top: 120, behavior: "smooth" });
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                    page >= totalPages - 1
                      ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                      : "bg-white text-emerald-600 border border-gray-200 hover:bg-emerald-50"
                  }`}
                >
                  {t("jl_next_page", "Trang sau")} <i className="fas fa-chevron-right ml-1"></i>
                </button>
              </div>
            )}

          </main>

        </div>
      </div>

      <JobAdvancedFilterModal
        isOpen={isAdvancedOpen}
        initialGroups={advancedGroups.length ? advancedGroups : [[createJobCondition()]]}
        onClose={() => setIsAdvancedOpen(false)}
        onApply={handleAdvancedApply}
      />

    </div>
  );
}
