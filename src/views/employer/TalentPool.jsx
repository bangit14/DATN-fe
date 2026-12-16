import React, { useState, useEffect, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import cvService from "services/cvService";
import jobService from "services/jobService";
import { getErrorMessage } from "utils/errorHandler";
import { safeUrl } from "utils/safeUrl";
import {
  ArrowLeft,
  Users,
  Search,
  Bookmark,
  BookmarkCheck,
  Eye,
  MapPin,
  Briefcase,
  Sparkles,
  Loader2,
  RefreshCw,
  Clock,
} from "lucide-react";

const SAVED_KEY = "employer.talentPool.saved";
const MATCH_LEVELS = ["Không phù hợp", "Có tiềm năng", "Phù hợp"];
const MATCH_LEVEL_CLS = [
  "bg-red-100 text-red-700",
  "bg-amber-100 text-amber-800",
  "bg-emerald-100 text-emerald-800",
];

const loadSaved = () => {
  try {
    return JSON.parse(localStorage.getItem(SAVED_KEY)) || [];
  } catch {
    return [];
  }
};

const pageListOf = (res) => {
  const data = res?.data?.data || res?.data?.result || res?.data || res || {};
  return data.content || (Array.isArray(data) ? data : []);
};

export default function TalentPool() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  const [activeTab, setActiveTab] = useState("all"); // "all" | "saved"
  const [myJobs, setMyJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(searchParams.get("postId") || "");
  const [minLevel, setMinLevel] = useState(1); // 1 = Có tiềm năng + Phù hợp, 2 = Chỉ Phù hợp

  const [candidates, setCandidates] = useState([]);
  const [scanMeta, setScanMeta] = useState({
    jobTitle: "",
    scanning: false,
    totalCandidates: 0,
    scoredCount: 0,
    matchedCount: 0,
    lastMatchedAt: null,
  });
  const [refreshing, setRefreshing] = useState(false);
  const [saved, setSaved] = useState(loadSaved);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ keyword: "", skill: "", location: "" });

  useEffect(() => {
    localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
  }, [saved]);

  // 1. Tải danh sách tin của nhà tuyển dụng để chấm AI phù hợp theo tin
  useEffect(() => {
    let cancelled = false;
    jobService
      .getMyPosts(0, 100)
      .then((res) => {
        if (cancelled) return;
        const list = pageListOf(res);
        setMyJobs(list);
        if (!selectedJobId && list.length > 0) {
          const activeJob = list.find((j) => j.status === "ACTIVE") || list[0];
          setSelectedJobId(String(activeJob.id));
        }
      })
      .catch(() => {
        if (!cancelled) setMyJobs([]);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2. Gọi API AI Matching chạy ngầm trên các CV công khai (chỉ trả về CV được AI chấm phù hợp)
  const fetchMatchedCandidates = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const res = await cvService.getMatchedTalentPool({
          jobPostId: selectedJobId || undefined,
          minLevel,
          keyword: filters.keyword.trim() || undefined,
          skill: filters.skill.trim() || undefined,
          location: filters.location || undefined,
        });
        setCandidates(res?.list || []);
        setScanMeta({
          jobTitle: res?.jobTitle || "",
          scanning: Boolean(res?.scanning),
          totalCandidates: res?.totalCandidates ?? 0,
          scoredCount: res?.scoredCount ?? 0,
          matchedCount: res?.matchedCount ?? (res?.list?.length || 0),
          lastMatchedAt: res?.lastMatchedAt || null,
        });
      } catch (error) {
        if (!silent) {
          setCandidates([]);
          setScanMeta((prev) => ({ ...prev, scanning: false, matchedCount: 0 }));
          toast.error(getErrorMessage(error, t, "talent_pool_search_error"));
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [selectedJobId, minLevel, filters.keyword, filters.skill, filters.location, t]
  );

  useEffect(() => {
    fetchMatchedCandidates(false);
  }, [selectedJobId, minLevel]); // eslint-disable-line react-hooks/exhaustive-deps

  // 3. Tự động cập nhật khi AI vẫn đang chấm ngầm các CV công khai
  useEffect(() => {
    if (!scanMeta.scanning || activeTab !== "all") return;
    const timer = setTimeout(() => {
      fetchMatchedCandidates(true);
    }, 2500);
    return () => clearTimeout(timer);
  }, [scanMeta.scanning, scanMeta.scoredCount, activeTab, fetchMatchedCandidates]);

  const isSaved = (id) => saved.some((c) => c.id === id);

  const handleToggleSave = (candidate) => {
    if (isSaved(candidate.id)) {
      setSaved((prev) => prev.filter((c) => c.id !== candidate.id));
      toast.info(t("talent_pool_007", "Đã gỡ {{v0}} khỏi kho ứng viên tiềm năng.", { v0: candidate.fullName }));
    } else {
      setSaved((prev) => [...prev, candidate]);
      toast.success(t("talent_pool_008", "Đã lưu {{v0}} vào Kho tài năng tiềm năng!", { v0: candidate.fullName }));
    }
  };

  const handleJobChange = (nextJobId) => {
    setSelectedJobId(nextJobId);
    if (nextJobId) setSearchParams({ postId: nextJobId });
    else setSearchParams({});
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setActiveTab("all");
    fetchMatchedCandidates(false);
  };

  const handleRefreshNow = async () => {
    if (!selectedJobId || refreshing || scanMeta.scanning) return;
    setRefreshing(true);
    try {
      await cvService.refreshTalentPoolMatches(selectedJobId);
      setScanMeta((prev) => ({ ...prev, scanning: true }));
      toast.info("Đã kích hoạt chấm AI lại cho tin này. Kết quả sẽ tự động cập nhật.");
    } catch (error) {
      toast.error(getErrorMessage(error, t, "talent_pool_search_error"));
    } finally {
      setRefreshing(false);
    }
  };

  const formatLastMatched = (iso) => {
    if (!iso) return null;
    try {
      return new Date(iso).toLocaleString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
        day: "2-digit",
        month: "2-digit",
      });
    } catch {
      return null;
    }
  };

  const displayed = activeTab === "saved" ? saved : candidates;
  const inputClass =
    "w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition";

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="mb-2">
            <Link
              to="/employer/my-jobs"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-600 hover:text-emerald-700 bg-white border border-gray-200 hover:border-emerald-300 px-3 py-1.5 rounded-xl transition shadow-sm"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t("candidates_management_back_jobs", "Quay lại danh sách tin")}</span>
            </Link>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-600" />
            <span>{t("talent_pool_014", "Kho tài năng (AI gợi ý)")}</span>
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {t("talent_pool_ai_hint", "AI tự động so khớp định kỳ mỗi 1 giờ và lưu sẵn kết quả phù hợp cho từng tin.")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab(activeTab === "all" ? "saved" : "all")}
          aria-pressed={activeTab === "saved"}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-1.5 ${
            activeTab === "saved"
              ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
              : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
          }`}
        >
          <BookmarkCheck className="w-4 h-4" />
          <span>{t("talent_pool_saved_btn", "Đã lưu")} ({saved.length})</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm space-y-4">
        {/* Chọn tin tuyển dụng & ngưỡng AI */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-4 border-b border-gray-100">
          <div className="md:col-span-2">
            <label htmlFor="tp-job" className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
              {t("talent_pool_select_job", "Tin tuyển dụng để AI so khớp")}
            </label>
            <select
              id="tp-job"
              value={selectedJobId}
              onChange={(e) => handleJobChange(e.target.value)}
              className={`${inputClass} font-semibold`}
            >
              {myJobs.length === 0 ? (
                <option value="">{t("talent_pool_no_jobs", "Bạn chưa có tin tuyển dụng nào")}</option>
              ) : (
                myJobs.map((j) => (
                  <option key={j.id} value={String(j.id)}>
                    {j.title} ({j.status === "ACTIVE" ? "Đang tuyển" : j.status})
                  </option>
                ))
              )}
            </select>
          </div>
          <div>
            <label htmlFor="tp-min-level" className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
              {t("talent_pool_min_level", "Mức độ phù hợp AI")}
            </label>
            <select
              id="tp-min-level"
              value={minLevel}
              onChange={(e) => setMinLevel(Number(e.target.value))}
              className={`${inputClass} font-semibold`}
            >
              <option value={1}>Có tiềm năng & Phù hợp (Mức 1–2)</option>
              <option value={2}>Chỉ ứng viên Phù hợp (Mức 2)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-2">
            <label htmlFor="tp-keyword" className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
              {t("talent_pool_017", "Từ khóa")}
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-2.5" aria-hidden="true" />
              <input
                id="tp-keyword"
                type="text"
                value={filters.keyword}
                onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
                placeholder={t("talent_pool_018", "Nhập tên ứng viên, chức danh, trường học...")}
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>
          <div>
            <label htmlFor="tp-skill" className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
              {t("talent_pool_019", "Kỹ năng")}
            </label>
            <input
              id="tp-skill"
              type="text"
              value={filters.skill}
              onChange={(e) => setFilters({ ...filters, skill: e.target.value })}
              placeholder={t("talent_pool_skill_ph", "VD: Java, Kế toán, AutoCAD")}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="tp-location" className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
              {t("talent_pool_027", "Địa điểm làm việc")}
            </label>
            <select
              id="tp-location"
              value={filters.location}
              onChange={(e) => setFilters({ ...filters, location: e.target.value })}
              className={`${inputClass} font-semibold`}
            >
              <option value="">{t("talent_pool_028", "Toàn quốc")}</option>
              <option value="Hà Nội">{t("talent_pool_029", "Hà Nội")}</option>
              <option value="Hồ Chí Minh">{t("talent_pool_030", "TP. Hồ Chí Minh")}</option>
              <option value="Đà Nẵng">{t("talent_pool_031", "Đà Nẵng")}</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100">
          <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-emerald-700" aria-live="polite">
            {activeTab === "saved" ? (
              <span>{t("talent_pool_saved_count", "{{v0}} ứng viên đã lưu", { v0: saved.length })}</span>
            ) : scanMeta.scanning ? (
              <span className="inline-flex items-center gap-1.5 text-amber-700">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                AI đang quét & lưu kết quả vào hệ thống ({scanMeta.scoredCount}/{scanMeta.totalCandidates} CV)...
              </span>
            ) : (
              <>
                <span>
                  Tìm thấy {scanMeta.matchedCount} ứng viên phù hợp (trong {scanMeta.totalCandidates} CV công khai)
                </span>
                {formatLastMatched(scanMeta.lastMatchedAt) && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-gray-500 bg-gray-100 px-2.5 py-0.5 rounded-full">
                    <Clock className="w-3 h-3 text-gray-400" />
                    Cập nhật lúc {formatLastMatched(scanMeta.lastMatchedAt)} (định kỳ 1 giờ/lần)
                  </span>
                )}
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            {selectedJobId && activeTab === "all" && (
              <button
                type="button"
                onClick={handleRefreshNow}
                disabled={refreshing || scanMeta.scanning}
                className="bg-white hover:bg-emerald-50 disabled:opacity-50 text-emerald-700 border border-emerald-200 font-bold text-xs px-3.5 py-2 rounded-xl transition flex items-center gap-1.5"
                title="Chạy lại AI matching ngay cho tin này thay vì chờ lịch 1 giờ"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing || scanMeta.scanning ? "animate-spin" : ""}`} />
                <span>Chấm lại ngay</span>
              </button>
            )}
            <button
              type="submit"
              disabled={loading}
              className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-xs px-5 py-2 rounded-xl shadow transition flex items-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t("talent_pool_034", "Lọc ứng viên")}</span>
            </button>
          </div>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {loading && activeTab === "all" ? (
          <div className="col-span-full py-20 text-center text-gray-400" role="status">
            <i className="fas fa-circle-notch fa-spin text-3xl text-emerald-600 mb-2" aria-hidden="true"></i>
            <p className="text-xs">{t("talent_pool_035", "Đang quét CV công khai và chấm điểm AI...")}</p>
          </div>
        ) : displayed.length === 0 ? (
          <div className="col-span-full py-20 bg-white rounded-3xl border border-gray-200 text-center text-gray-400">
            <Users className="w-12 h-12 mx-auto mb-2 opacity-40 text-emerald-600" aria-hidden="true" />
            <h3 className="text-base font-bold text-gray-800">
              {activeTab === "saved"
                ? t("talent_pool_saved_empty", "Bạn chưa lưu ứng viên nào")
                : scanMeta.scanning
                  ? "AI đang phân tích ngầm các CV công khai..."
                  : t("talent_pool_036", "Chưa có ứng viên công khai nào đạt mức phù hợp cho tin này")}
            </h3>
            <p className="text-xs mt-1">
              {scanMeta.scanning
                ? "Danh sách sẽ tự động cập nhật ngay khi AI chấm xong."
                : t("talent_pool_037", "Hãy thử chọn tin tuyển dụng khác hoặc hạ mức lọc xuống 'Có tiềm năng & Phù hợp'.")}
            </p>
          </div>
        ) : (
          displayed.map((c) => {
            const fileUrl = c.pdfUrl || c.cvUrl;
            const saved_ = isSaved(c.id);
            const lvl = c.matchLevel;
            return (
              <div
                key={c.id}
                className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:border-emerald-300 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex items-start gap-4 min-w-0">
                      {c.avatarUrl ? (
                        <img src={c.avatarUrl} alt="" className="w-14 h-14 rounded-2xl object-cover border-2 border-emerald-500 shadow-sm" />
                      ) : (
                        <div className="w-14 h-14 shrink-0 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-lg font-bold" aria-hidden="true">
                          {(c.fullName || "?").trim().charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="font-bold text-gray-900 text-base truncate">{c.fullName}</h3>
                        {c.headline && <p className="text-xs font-semibold text-emerald-700 mt-0.5">{c.headline}</p>}
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          {lvl != null && MATCH_LEVELS[lvl] && (
                            <span className={`text-xs font-black px-2 py-0.5 rounded-full whitespace-nowrap ${MATCH_LEVEL_CLS[lvl]}`}>
                              AI: {MATCH_LEVELS[lvl]}
                            </span>
                          )}
                          {c.matchScore != null && (
                            <span className="text-xs font-bold text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full">
                              Điểm: {Number(c.matchScore).toFixed(2)}
                            </span>
                          )}
                          {c.openToWork && (
                            <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-2 py-0.5 rounded-full">
                              {t("talent_pool_open_to_work", "Đang tìm việc")}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleSave(c)}
                      aria-pressed={saved_}
                      className={`p-2.5 rounded-2xl transition ${
                        saved_ ? "bg-amber-100 text-amber-600 hover:bg-amber-200" : "bg-gray-100 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
                      }`}
                      title={saved_ ? t("talent_pool_038", "Đã lưu vào kho tiềm năng") : t("talent_pool_039", "Lưu vào kho tiềm năng")}
                      aria-label={saved_ ? t("talent_pool_038", "Đã lưu vào kho tiềm năng") : t("talent_pool_039", "Lưu vào kho tiềm năng")}
                    >
                      <Bookmark className={`w-4 h-4 ${saved_ ? "fill-current" : ""}`} />
                    </button>
                  </div>

                  {c.matchExplanation && (
                    <div className="mb-4 p-3 rounded-2xl bg-emerald-50/60 border border-emerald-100 text-xs text-gray-700 whitespace-pre-line line-clamp-4">
                      {c.matchExplanation}
                    </div>
                  )}

                  {c.skills?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {c.skills.map((sk) => (
                        <span key={sk} className="bg-emerald-50 text-emerald-800 text-xs font-semibold px-2.5 py-1 rounded-lg border border-emerald-200">
                          {sk}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2 py-3 border-t border-gray-100 text-xs text-gray-600">
                    <div className="flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-gray-400" aria-hidden="true" />
                      <span className="font-semibold text-gray-800">
                        {c.experienceYears != null
                          ? `${c.experienceYears} ${t("talent_pool_041", "năm")}`
                          : t("talent_pool_no_exp", "Chưa cập nhật")}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 min-w-0">
                      <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" aria-hidden="true" />
                      <span className="font-semibold text-gray-800 truncate">{c.address || t("talent_pool_no_exp", "Chưa cập nhật")}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100">
                  {fileUrl ? (
                    <a
                      href={safeUrl(fileUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs py-2.5 rounded-xl transition flex items-center justify-center gap-1.5"
                    >
                      <Eye className="w-4 h-4 text-gray-500" aria-hidden="true" />
                      <span>{t("talent_pool_044", "Xem CV chi tiết")}</span>
                    </a>
                  ) : (
                    <p className="text-center text-xs text-gray-400">{t("talent_pool_no_file", "Ứng viên chưa có file CV")}</p>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
