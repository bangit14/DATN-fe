import React, { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "context/AuthContext";
import {
  ChevronDown,
  SlidersHorizontal,
  X,
  RotateCcw,
} from "lucide-react";

import jobService from "services/jobService";
import profileService from "services/profileService";
import matchingService from "services/matchingService";
import cvService from "services/cvService";

import JobCard from "components/Cards/JobCard";
import EmptyState from "components/common/EmptyState";
import JobAdvancedFilterModal from "components/Modals/JobAdvancedFilterModal";

const SALARY_PRESETS = [
  { id: "all", label: "Tất cả", minM: null, maxM: null, negotiable: false },
  { id: "under10", label: "Dưới 10 triệu", minM: null, maxM: 10, negotiable: false },
  { id: "10-15", label: "10 - 15 triệu", minM: 10, maxM: 15, negotiable: false },
  { id: "15-20", label: "15 - 20 triệu", minM: 15, maxM: 20, negotiable: false },
  { id: "20-30", label: "20 - 30 triệu", minM: 20, maxM: 30, negotiable: false },
  { id: "30-50", label: "30 - 50 triệu", minM: 30, maxM: 50, negotiable: false },
  { id: "over50", label: "Trên 50 triệu", minM: 50, maxM: null, negotiable: false },
  { id: "negotiable", label: "Thỏa thuận", minM: null, maxM: null, negotiable: true },
];

function FilterSection({ title, defaultOpen = true, badge, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-gray-100 py-3.5 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between text-left"
      >
        <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
          {title}
          {badge ? (
            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-100 px-1 text-[10px] font-bold text-emerald-700">
              {badge}
            </span>
          ) : null}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && <div className="mt-2.5">{children}</div>}
    </div>
  );
}

export default function JobList() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  // Dynamic options loaded from Backend API (/api/jobs/filter-options)
  const [filterOptions, setFilterOptions] = useState({
    industries: [],
    locations: [],
    levels: [],
    workModes: [
      { value: "ONSITE", label: "Tại văn phòng (On-site)", count: 0 },
      { value: "HYBRID", label: "Linh hoạt (Hybrid)", count: 0 },
      { value: "REMOTE", label: "Từ xa (Remote)", count: 0 },
    ],
    skills: [],
    companies: [],
  });
  const [optionsLoading, setOptionsLoading] = useState(true);

  // Filter States
  const [keyword, setKeyword] = useState(searchParams.get("keyword") || "");
  const [selectedIndustryId, setSelectedIndustryId] = useState(null);
  const [selectedIndustryName, setSelectedIndustryName] = useState(searchParams.get("industry") || "");
  const [selectedPosition, setSelectedPosition] = useState("");
  const [selectedCity, setSelectedCity] = useState(searchParams.get("city") || searchParams.get("location") || "");
  const [selectedWorkMode, setSelectedWorkMode] = useState(searchParams.get("workMode") || "ALL");
  const [selectedLevel, setSelectedLevel] = useState(searchParams.get("level") || "");
  const [selectedSkillId, setSelectedSkillId] = useState(null);
  const [selectedSkillName, setSelectedSkillName] = useState("");
  const [skillQuery, setSkillQuery] = useState("");

  // Salary Filter States
  const [salaryPreset, setSalaryPreset] = useState("all");
  const [salaryMinM, setSalaryMinM] = useState("");
  const [salaryMaxM, setSalaryMaxM] = useState("");
  const [appliedSalary, setAppliedSalary] = useState({ minM: null, maxM: null, negotiable: false });

  // Category & Skill Expand UI States
  const [collapsedIndustries, setCollapsedIndustries] = useState({});
  const [showAllIndustries, setShowAllIndustries] = useState(false);
  const [showAllSkills, setShowAllSkills] = useState(false);

  // AI & Advanced AND/OR Filter Modal States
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

  // Fetch all real filter options from backend DB
  useEffect(() => {
    let cancelled = false;
    setOptionsLoading(true);
    jobService
      .getFilterOptions()
      .then((opts) => {
        if (cancelled || !opts) return;
        setFilterOptions({
          industries: opts.industries || [],
          locations: opts.locations || [],
          levels: opts.levels || [],
          workModes: opts.workModes || [],
          skills: opts.skills || [],
          companies: opts.companies || [],
        });
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setOptionsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const advancedConditionCount = useMemo(
    () => advancedGroups.reduce((acc, g) => acc + g.length, 0),
    [advancedGroups]
  );

  const activeFilterCount = useMemo(() => {
    let count = advancedConditionCount;
    if (selectedIndustryId || selectedIndustryName) count++;
    if (selectedPosition) count++;
    if (selectedCity) count++;
    if (selectedWorkMode && selectedWorkMode !== "ALL") count++;
    if (selectedLevel) count++;
    if (selectedSkillId || selectedSkillName) count++;
    if (appliedSalary.negotiable || appliedSalary.minM != null || appliedSalary.maxM != null) count++;
    return count;
  }, [
    advancedConditionCount,
    selectedIndustryId,
    selectedIndustryName,
    selectedPosition,
    selectedCity,
    selectedWorkMode,
    selectedLevel,
    selectedSkillId,
    selectedSkillName,
    appliedSalary,
  ]);

  const handleToggleIndustry = (ind) => {
    setAdvancedGroups([]);
    if (selectedIndustryId === ind.id) {
      setSelectedIndustryId(null);
      setSelectedIndustryName("");
    } else {
      setSelectedIndustryId(ind.id);
      setSelectedIndustryName(ind.name);
      setSelectedPosition("");
    }
  };

  const handleSelectPosition = (pos, ind) => {
    setAdvancedGroups([]);
    if (selectedPosition === pos) {
      setSelectedPosition("");
    } else {
      setSelectedPosition(pos);
      if (ind) {
        setSelectedIndustryId(ind.id);
        setSelectedIndustryName(ind.name);
      }
    }
  };

  const handleSelectSkill = (sk) => {
    setAdvancedGroups([]);
    if (selectedSkillId === sk.id) {
      setSelectedSkillId(null);
      setSelectedSkillName("");
    } else {
      setSelectedSkillId(sk.id);
      setSelectedSkillName(sk.name);
    }
  };

  const handleSelectSalaryPreset = (preset) => {
    setAdvancedGroups([]);
    setSalaryPreset(preset.id);
    setSalaryMinM("");
    setSalaryMaxM("");
    setAppliedSalary({
      minM: preset.minM,
      maxM: preset.maxM,
      negotiable: preset.negotiable,
    });
  };

  const handleApplyCustomSalary = () => {
    const minVal = salaryMinM !== "" ? Number(salaryMinM) : null;
    const maxVal = salaryMaxM !== "" ? Number(salaryMaxM) : null;
    if (minVal == null && maxVal == null) return;
    setAdvancedGroups([]);
    setSalaryPreset("custom");
    setAppliedSalary({ minM: minVal, maxM: maxVal, negotiable: false });
  };

  const clearFilters = () => {
    setKeyword("");
    setSelectedIndustryId(null);
    setSelectedIndustryName("");
    setSelectedPosition("");
    setSelectedCity("");
    setSelectedWorkMode("ALL");
    setSelectedLevel("");
    setSelectedSkillId(null);
    setSelectedSkillName("");
    setSalaryPreset("all");
    setSalaryMinM("");
    setSalaryMaxM("");
    setAppliedSalary({ minM: null, maxM: null, negotiable: false });
    setAdvancedGroups([]);
    setIsAiMatching(false);
    setFilterRevision((r) => r + 1);
  };

  const handleAdvancedApply = (groups) => {
    setAdvancedGroups(groups);
    setIsAdvancedOpen(false);
    setFilterRevision((r) => r + 1);
  };

  const enrichJobsWithCompanies = async (rawJobs) => {
    const missingCompanyIds = [
      ...new Set(rawJobs.filter((j) => j.companyId && !j.companyLogo).map((j) => j.companyId)),
    ];
    const companyMap = {};
    if (missingCompanyIds.length > 0) {
      const companyInfos = await Promise.all(
        missingCompanyIds.map(async (id) => {
          try {
            const res = await profileService.getCompanyById(id);
            return { id, data: res };
          } catch {
            return { id, data: null };
          }
        })
      );
      companyInfos.forEach((item) => {
        if (item.data) companyMap[item.id] = item.data;
      });
    }
    return rawJobs.map((job) => {
      const comp = job.companyId ? companyMap[job.companyId] : null;
      return {
        ...job,
        companyName: job.companyName || comp?.name || t("unknown_company", "Doanh nghiệp"),
        companyLogo: job.companyLogo || comp?.logoUrl || null,
      };
    });
  };

  const fetchJobs = async (targetPage = 0) => {
    setLoading(true);
    setLoadError(false);
    try {
      if (isAiMatching && user?.role === "CANDIDATE") {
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

      // If Advanced AND/OR groups are active -> call POST /api/jobs/getJobPostPage natively
      if (advancedGroups.length > 0) {
        const postFieldFilter = advancedGroups.map((group) =>
          group.map((cond) => ({
            field: cond.field,
            op: cond.op,
            value: String(cond.value).trim(),
          }))
        );
        const res = await jobService.filterJobs({
          pageIndex: targetPage + 1,
          pageSize: PAGE_SIZE,
          keyword: keyword.trim() || undefined,
          postFieldFilter,
        });
        const rawJobs = res?.list || [];
        const total = res?.total ?? rawJobs.length;
        setJobs(await enrichJobsWithCompanies(rawJobs));
        setTotalElements(total);
        setTotalPages(Math.ceil(total / PAGE_SIZE));
        setPage(targetPage);
        setLoading(false);
        return;
      }

      // Standard Sidebar Search Flow
      const searchKeyword = [keyword.trim(), selectedPosition.trim()].filter(Boolean).join(" ");
      const extra = {
        industryId: selectedIndustryId || undefined,
        industry: !selectedIndustryId && selectedIndustryName ? selectedIndustryName : undefined,
        salaryNegotiable: appliedSalary.negotiable || undefined,
        minSalary:
          !appliedSalary.negotiable && appliedSalary.minM != null
            ? Math.round(appliedSalary.minM * 1_000_000)
            : undefined,
        maxSalary:
          !appliedSalary.negotiable && appliedSalary.maxM != null
            ? Math.round(appliedSalary.maxM * 1_000_000)
            : undefined,
      };

      const data = await jobService.searchJobs(
        searchKeyword,
        selectedWorkMode,
        selectedCity,
        selectedSkillId || "",
        "",
        targetPage,
        PAGE_SIZE,
        selectedLevel,
        extra
      );

      if (data && data.content) {
        setJobs(await enrichJobsWithCompanies(data.content));
        setTotalPages(data.totalPages || 0);
        setTotalElements(data.totalElements || 0);
        setPage(targetPage);
      } else {
        setJobs([]);
        setTotalElements(0);
        setTotalPages(0);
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
    const ind = searchParams.get("industry") || "";

    if (kw) setKeyword(kw);
    if (ind) setSelectedIndustryName(ind);
    if (sk && !kw) setKeyword(sk);
    if (loc) setSelectedCity(loc);
    if (wm) setSelectedWorkMode(wm);
    if (lvl) setSelectedLevel(lvl);
  }, [searchParams]);

  useEffect(() => {
    fetchJobs(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    selectedIndustryId,
    selectedIndustryName,
    selectedPosition,
    selectedCity,
    selectedWorkMode,
    selectedLevel,
    selectedSkillId,
    appliedSalary,
    isAiMatching,
    filterRevision,
  ]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs(0);
  };

  const visibleIndustries = showAllIndustries
    ? filterOptions.industries
    : filterOptions.industries.slice(0, 6);

  const filteredSkills = useMemo(() => {
    const q = skillQuery.trim().toLowerCase();
    const list = q
      ? filterOptions.skills.filter((s) => s.name?.toLowerCase().includes(q))
      : filterOptions.skills;
    return showAllSkills || q ? list.slice(0, 60) : list.slice(0, 15);
  }, [filterOptions.skills, skillQuery, showAllSkills]);

  const salaryChipLabel = () => {
    if (appliedSalary.negotiable) return "Lương: Thỏa thuận";
    if (appliedSalary.minM != null && appliedSalary.maxM != null)
      return `Lương: ${appliedSalary.minM}–${appliedSalary.maxM} triệu`;
    if (appliedSalary.minM != null) return `Lương: Trên ${appliedSalary.minM} triệu`;
    if (appliedSalary.maxM != null) return `Lương: Dưới ${appliedSalary.maxM} triệu`;
    return null;
  };

  return (
    <div className="bg-slate-50 min-h-screen pt-20 pb-16">
      {/* Top Search Banner */}
      <div className="bg-white border-b border-gray-200 py-5 mb-7 shadow-xs">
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
              {keyword && (
                <button
                  type="button"
                  onClick={() => {
                    setKeyword("");
                    setFilterRevision((r) => r + 1);
                  }}
                  className="text-gray-400 hover:text-gray-600 ml-2"
                  aria-label="Xóa từ khóa"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm px-6 py-2.5 rounded-xl shadow-xs hover:shadow transition-all flex items-center justify-center gap-2"
            >
              <i className="fas fa-search text-xs"></i>
              <span>{t("jl_search", "Tìm kiếm")}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsAdvancedOpen(true)}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold shadow-xs transition-all ${
                advancedConditionCount > 0
                  ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                  : "border-emerald-600 bg-white text-emerald-700 hover:bg-emerald-50"
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>{t("jl_advanced_filter", "Lọc nâng cao")}</span>
              {advancedConditionCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1.5 text-xs text-white">
                  {advancedConditionCount}
                </span>
              )}
            </button>

            {user?.role === "CANDIDATE" && (
              <button
                type="button"
                onClick={() => setIsAiMatching(!isAiMatching)}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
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

      {/* Main Layout: Backend-driven Sidebar Left + Job Results Right */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-7 items-start">
          {/* Left Filter Sidebar */}
          <aside className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden lg:sticky lg:top-24">
            <div className="flex items-center justify-between px-4 py-3.5 bg-emerald-50/60 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-emerald-600" />
                <span>{t("jl_filters", "Bộ lọc tìm kiếm")}</span>
              </h3>
              {activeFilterCount > 0 && (
                <span className="text-[11px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded-full">
                  {activeFilterCount}
                </span>
              )}
            </div>

            <div className="px-4 max-h-[calc(100vh-14rem)] overflow-y-auto">
              {/* 1. Theo danh mục nghề (Screenshot 2 style, from Backend API) */}
              <FilterSection
                title="Theo danh mục nghề"
                badge={selectedIndustryId || selectedIndustryName ? 1 : 0}
              >
                {optionsLoading ? (
                  <p className="text-xs text-gray-400 py-2">Đang tải danh mục...</p>
                ) : filterOptions.industries.length === 0 ? (
                  <p className="text-xs text-gray-400 py-2">Chưa có dữ liệu ngành nghề.</p>
                ) : (
                  <div className="space-y-3">
                    {visibleIndustries.map((ind) => {
                      const isChecked = selectedIndustryId === ind.id;
                      const isCollapsed = Boolean(collapsedIndustries[ind.id]);
                      const hasPositions = Array.isArray(ind.positions) && ind.positions.length > 0;

                      return (
                        <div key={ind.id} className="space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <label className="flex items-start gap-2 text-xs text-gray-800 cursor-pointer flex-1 min-w-0">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handleToggleIndustry(ind)}
                                className="mt-0.5 h-4 w-4 rounded border-gray-300 accent-emerald-600 shrink-0"
                              />
                              <span className="min-w-0 leading-snug">
                                <span
                                  className={`block truncate ${
                                    isChecked ? "font-bold text-emerald-700" : "font-semibold"
                                  }`}
                                  title={ind.name}
                                >
                                  {ind.name}
                                </span>
                                <span className="text-[11px] text-gray-400">({ind.count})</span>
                              </span>
                            </label>
                            {hasPositions && (
                              <button
                                type="button"
                                onClick={() =>
                                  setCollapsedIndustries((prev) => ({
                                    ...prev,
                                    [ind.id]: !prev[ind.id],
                                  }))
                                }
                                className="p-0.5 text-gray-400 hover:text-emerald-600 shrink-0"
                                aria-label={`Đóng/mở ${ind.name}`}
                              >
                                <ChevronDown
                                  className={`w-4 h-4 transition-transform ${
                                    isCollapsed ? "" : "rotate-180"
                                  }`}
                                />
                              </button>
                            )}
                          </div>

                          {/* Sub-position rounded pills (Screenshot 2 style) */}
                          {hasPositions && !isCollapsed && (
                            <div className="pl-6 flex flex-col items-start gap-1.5">
                              {ind.positions.map((pos) => {
                                const active = selectedPosition === pos;
                                return (
                                  <button
                                    key={pos}
                                    type="button"
                                    onClick={() => handleSelectPosition(pos, ind)}
                                    title={pos}
                                    className={`max-w-full truncate rounded-full border px-3 py-1 text-[11px] transition ${
                                      active
                                        ? "border-emerald-600 bg-emerald-50 text-emerald-700 font-bold"
                                        : "border-gray-300 bg-white text-gray-700 hover:border-emerald-400 hover:text-emerald-700"
                                    }`}
                                  >
                                    {pos}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {filterOptions.industries.length > 6 && (
                      <button
                        type="button"
                        onClick={() => setShowAllIndustries((v) => !v)}
                        className="pt-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                      >
                        {showAllIndustries
                          ? "Thu gọn"
                          : `Xem thêm (${filterOptions.industries.length - 6} ngành)`}
                      </button>
                    )}
                  </div>
                )}
              </FilterSection>

              {/* 2. Mức lương */}
              <FilterSection title="Mức lương" badge={salaryChipLabel() ? 1 : 0}>
                <div className="space-y-1.5">
                  {SALARY_PRESETS.map((preset) => (
                    <label
                      key={preset.id}
                      className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer hover:text-emerald-600 py-0.5"
                    >
                      <input
                        type="radio"
                        name="salaryPreset"
                        checked={salaryPreset === preset.id}
                        onChange={() => handleSelectSalaryPreset(preset)}
                        className="accent-emerald-600"
                      />
                      <span
                        className={
                          salaryPreset === preset.id ? "font-semibold text-emerald-700" : ""
                        }
                      >
                        {preset.label}
                      </span>
                    </label>
                  ))}

                  <div className="pt-2 space-y-2">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min="0"
                        max="999"
                        value={salaryMinM}
                        onChange={(e) => setSalaryMinM(e.target.value)}
                        placeholder="Từ"
                        aria-label="Mức lương tối thiểu (triệu)"
                        className="w-full rounded-lg border border-gray-200 bg-gray-50 px-2 py-1.5 text-xs text-gray-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
                      />
                      <span className="text-gray-400 text-xs">-</span>
                      <input
                        type="number"
                        min="0"
                        max="999"
                        value={salaryMaxM}
                        onChange={(e) => setSalaryMaxM(e.target.value)}
                        placeholder="Đến"
                        aria-label="Mức lương tối đa (triệu)"
                        className="w-full rounded-lg border border-gray-200 bg-gray-50 px-2 py-1.5 text-xs text-gray-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
                      />
                      <span className="text-[11px] text-gray-500 shrink-0">triệu</span>
                    </div>
                    <button
                      type="button"
                      disabled={salaryMinM === "" && salaryMaxM === ""}
                      onClick={handleApplyCustomSalary}
                      className="w-full rounded-lg border border-emerald-600 bg-emerald-50 hover:bg-emerald-600 hover:text-white disabled:opacity-40 text-emerald-700 text-xs font-bold py-1.5 transition"
                    >
                      Áp dụng
                    </button>
                  </div>
                </div>
              </FilterSection>

              {/* 3. Cấp bậc (from Backend API) */}
              <FilterSection title="Cấp bậc" badge={selectedLevel ? 1 : 0}>
                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer hover:text-emerald-600 py-0.5">
                    <input
                      type="radio"
                      name="level"
                      checked={selectedLevel === ""}
                      onChange={() => {
                        setAdvancedGroups([]);
                        setSelectedLevel("");
                      }}
                      className="accent-emerald-600"
                    />
                    <span className={selectedLevel === "" ? "font-semibold text-emerald-700" : ""}>
                      Tất cả
                    </span>
                  </label>
                  {filterOptions.levels.map((lvl) => (
                    <label
                      key={lvl.value}
                      className="flex items-center justify-between gap-2 text-xs text-gray-700 cursor-pointer hover:text-emerald-600 py-0.5"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <input
                          type="radio"
                          name="level"
                          checked={selectedLevel === lvl.value}
                          onChange={() => {
                            setAdvancedGroups([]);
                            setSelectedLevel(lvl.value);
                          }}
                          className="accent-emerald-600"
                        />
                        <span
                          className={`truncate ${
                            selectedLevel === lvl.value ? "font-semibold text-emerald-700" : ""
                          }`}
                        >
                          {lvl.label}
                        </span>
                      </span>
                      <span className="text-[11px] text-gray-400">({lvl.count})</span>
                    </label>
                  ))}
                </div>
              </FilterSection>

              {/* 4. Hình thức làm việc (from Backend API) */}
              <FilterSection
                title={t("jl_work_mode", "Hình thức làm việc")}
                badge={selectedWorkMode !== "ALL" ? 1 : 0}
              >
                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer hover:text-emerald-600 py-0.5">
                    <input
                      type="radio"
                      name="workMode"
                      checked={selectedWorkMode === "ALL"}
                      onChange={() => {
                        setAdvancedGroups([]);
                        setSelectedWorkMode("ALL");
                      }}
                      className="accent-emerald-600"
                    />
                    <span className={selectedWorkMode === "ALL" ? "font-semibold text-emerald-700" : ""}>
                      Tất cả
                    </span>
                  </label>
                  {filterOptions.workModes.map((mode) => (
                    <label
                      key={mode.value}
                      className="flex items-center justify-between gap-2 text-xs text-gray-700 cursor-pointer hover:text-emerald-600 py-0.5"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <input
                          type="radio"
                          name="workMode"
                          checked={selectedWorkMode === mode.value}
                          onChange={() => {
                            setAdvancedGroups([]);
                            setSelectedWorkMode(mode.value);
                          }}
                          className="accent-emerald-600"
                        />
                        <span
                          className={`truncate ${
                            selectedWorkMode === mode.value ? "font-semibold text-emerald-700" : ""
                          }`}
                        >
                          {mode.label}
                        </span>
                      </span>
                      <span className="text-[11px] text-gray-400">({mode.count})</span>
                    </label>
                  ))}
                </div>
              </FilterSection>

              {/* 5. Địa điểm (from Backend API) */}
              <FilterSection
                title={t("jl_location", "Địa điểm")}
                badge={selectedCity ? 1 : 0}
              >
                <select
                  value={selectedCity}
                  onChange={(e) => {
                    setAdvancedGroups([]);
                    setSelectedCity(e.target.value);
                  }}
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-2 text-xs font-medium text-gray-700 focus:border-emerald-500 focus:bg-white focus:outline-none"
                >
                  <option value="">{t("jl_all_locations", "Tất cả địa điểm")}</option>
                  {filterOptions.locations.map((loc) => (
                    <option key={loc.value} value={loc.value}>
                      {loc.label} ({loc.count})
                    </option>
                  ))}
                </select>
              </FilterSection>

              {/* 6. Kỹ năng (from Backend API with quick search) */}
              <FilterSection
                title={t("jl_skills", "Kỹ năng")}
                defaultOpen={true}
                badge={selectedSkillId ? 1 : 0}
              >
                <div className="space-y-2">
                  <input
                    type="text"
                    value={skillQuery}
                    onChange={(e) => setSkillQuery(e.target.value)}
                    placeholder="Tìm nhanh kỹ năng..."
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-xs focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                  <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto">
                    {filteredSkills.map((sk) => {
                      const isSelected = selectedSkillId === sk.id;
                      return (
                        <button
                          key={sk.id}
                          type="button"
                          onClick={() => handleSelectSkill(sk)}
                          className={`text-[11px] px-2.5 py-1 rounded-full border font-medium transition-all ${
                            isSelected
                              ? "border-emerald-600 bg-emerald-600 text-white shadow-2xs"
                              : "border-gray-200 bg-white text-gray-700 hover:border-emerald-400 hover:text-emerald-700"
                          }`}
                        >
                          {sk.name}
                          {sk.count > 0 && (
                            <span className={`ml-1 ${isSelected ? "text-emerald-100" : "text-gray-400"}`}>
                              ({sk.count})
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {!skillQuery && filterOptions.skills.length > 15 && (
                    <button
                      type="button"
                      onClick={() => setShowAllSkills((v) => !v)}
                      className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                    >
                      {showAllSkills ? "Thu gọn" : "Xem thêm kỹ năng"}
                    </button>
                  )}
                </div>
              </FilterSection>
            </div>

            {/* Sidebar Footer Action */}
            <div className="p-3.5 border-t border-gray-100 bg-gray-50/70">
              <button
                type="button"
                disabled={activeFilterCount === 0 && !keyword}
                onClick={clearFilters}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white hover:border-red-300 hover:text-red-600 disabled:opacity-40 text-gray-600 text-xs font-bold py-2 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>
                  Xóa lọc{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
                </span>
              </button>
            </div>
          </aside>

          {/* Right Job Results List */}
          <main className="lg:col-span-3 space-y-5">
            {/* Header info + Active filter chips */}
            <div className="bg-white px-5 py-3.5 rounded-xl border border-gray-200 shadow-xs space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-gray-700">
                  {t("jl_found_prefix", "Tìm thấy")}{" "}
                  <span className="text-emerald-600 font-extrabold">{totalElements}</span>{" "}
                  {t("jl_found_suffix", "việc làm phù hợp")}
                </span>
                {isAiMatching && (
                  <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200 flex items-center gap-1">
                    <i className="fas fa-bolt text-amber-500"></i>{" "}
                    {t("jl_sorted_by_match", "Đang ưu tiên xếp theo độ khớp CV")}
                  </span>
                )}
              </div>

              {activeFilterCount > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-gray-100">
                  {advancedConditionCount > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                      Lọc nâng cao ({advancedConditionCount} điều kiện)
                      <button
                        type="button"
                        onClick={() => {
                          setAdvancedGroups([]);
                          setFilterRevision((r) => r + 1);
                        }}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {(selectedIndustryId || selectedIndustryName) && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                      Ngành: {selectedIndustryName}
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedIndustryId(null);
                          setSelectedIndustryName("");
                        }}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {selectedPosition && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                      Vị trí: {selectedPosition}
                      <button type="button" onClick={() => setSelectedPosition("")}>
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {salaryChipLabel() && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                      {salaryChipLabel()}
                      <button
                        type="button"
                        onClick={() => handleSelectSalaryPreset(SALARY_PRESETS[0])}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {selectedCity && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                      {selectedCity}
                      <button type="button" onClick={() => setSelectedCity("")}>
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {selectedLevel && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                      {selectedLevel}
                      <button type="button" onClick={() => setSelectedLevel("")}>
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {selectedWorkMode !== "ALL" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                      {selectedWorkMode}
                      <button type="button" onClick={() => setSelectedWorkMode("ALL")}>
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {selectedSkillName && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                      Kỹ năng: {selectedSkillName}
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSkillId(null);
                          setSelectedSkillName("");
                        }}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Grid Jobs */}
            {loading ? (
              <div className="py-20 text-center text-gray-400 bg-white rounded-2xl border border-gray-200">
                <i className="fas fa-circle-notch fa-spin text-3xl text-emerald-600 mb-3"></i>
                <p className="text-sm font-medium">
                  {t("jl_loading", "Đang tìm kiếm cơ hội việc làm tốt nhất...")}
                </p>
              </div>
            ) : loadError ? (
              <div className="py-16 text-center bg-white rounded-2xl border border-gray-200">
                <p className="text-sm text-gray-600 mb-4">
                  {t("jl_load_error", "Không thể tải danh sách việc làm. Vui lòng thử lại.")}
                </p>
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
                description={t(
                  "jl_empty_desc",
                  "Hãy thử bỏ bớt bộ lọc hoặc tìm kiếm với từ khóa kỹ năng khác."
                )}
                actionText={t("jl_clear_filters", "Xóa tất cả bộ lọc")}
                onAction={clearFilters}
              />
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="pt-4 flex justify-center items-center gap-2">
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
                  <i className="fas fa-chevron-left mr-1"></i>{" "}
                  {t("jl_prev_page", "Trang trước")}
                </button>

                <span className="text-xs font-bold text-gray-700 px-3">
                  {t("jl_page_of", "Trang {{page}} / {{total}}", {
                    page: page + 1,
                    total: totalPages,
                  })}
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
                  {t("jl_next_page", "Trang sau")}{" "}
                  <i className="fas fa-chevron-right ml-1"></i>
                </button>
              </div>
            )}
          </main>
        </div>
      </div>

      <JobAdvancedFilterModal
        isOpen={isAdvancedOpen}
        initialGroups={advancedGroups}
        filterOptions={filterOptions}
        onClose={() => setIsAdvancedOpen(false)}
        onApply={handleAdvancedApply}
      />
    </div>
  );
}
