import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import cvService from "services/cvService";
import { getErrorMessage } from "utils/errorHandler";
import { Users, Search, Bookmark, BookmarkCheck, Eye, MapPin, Briefcase } from "lucide-react";

// ponytail: the shortlist lives in this browser only (there is no talent-pool API yet); move it server-side
// when employers need it on several devices or shared across their team.
const SAVED_KEY = "employer.talentPool.saved";
const PAGE_SIZE = 20;

const loadSaved = () => {
  try {
    return JSON.parse(localStorage.getItem(SAVED_KEY)) || [];
  } catch {
    return [];
  }
};

export default function TalentPool() {
  const { t } = useTranslation();

  const [activeTab, setActiveTab] = useState("all"); // "all" | "saved"
  const [candidates, setCandidates] = useState([]);
  const [total, setTotal] = useState(0);
  const [saved, setSaved] = useState(loadSaved);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ keyword: "", skill: "", location: "" });

  useEffect(() => {
    localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
  }, [saved]);

  // Only public profiles come back (the API filters them); one card per candidate = their default CV.
  const fetchCandidates = async () => {
    setLoading(true);
    try {
      const res = await cvService.filterEmployerCvs({
        pageIndex: 1,
        pageSize: PAGE_SIZE,
        isDefault: true,
        keyword: filters.keyword.trim() || null,
        skill: filters.skill.trim() || null,
        location: filters.location || null,
      });
      setCandidates(res?.list || []);
      setTotal(res?.total || 0);
    } catch (error) {
      setCandidates([]);
      setTotal(0);
      toast.error(getErrorMessage(error, t, "talent_pool_search_error"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const handleSubmit = (e) => {
    e.preventDefault();
    setActiveTab("all");
    fetchCandidates();
  };

  const displayed = activeTab === "saved" ? saved : candidates;
  const inputClass =
    "w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition";

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            {t("talent_pool_014", "Kho tài năng & Tìm kiếm ứng viên tiềm năng")}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {t("talent_pool_public_hint", "Tìm trong hồ sơ của các ứng viên để chế độ công khai. Lưu ứng viên phù hợp vào kho để xem lại.")}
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
          <span>{t("talent_pool_016", "Kho tiềm năng (")}{saved.length})</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-2">
            <label htmlFor="tp-keyword" className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
              {t("talent_pool_017", "Từ khóa tìm kiếm (Keyword)")}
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

        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <span className="text-xs font-bold text-emerald-700" aria-live="polite">
            {activeTab === "saved"
              ? t("talent_pool_saved_count", "{{v0}} ứng viên đã lưu", { v0: saved.length })
              : t("talent_pool_found", "Tìm thấy {{v0}} ứng viên", { v0: total })}
          </span>
          <button
            type="submit"
            disabled={loading}
            className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-xs px-5 py-2 rounded-xl shadow transition flex items-center gap-1.5"
          >
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t("talent_pool_034", "Lọc ứng viên")}</span>
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {loading && activeTab === "all" ? (
          <div className="col-span-full py-20 text-center text-gray-400" role="status">
            <i className="fas fa-circle-notch fa-spin text-3xl text-emerald-600 mb-2" aria-hidden="true"></i>
            <p className="text-xs">{t("talent_pool_035", "Đang tìm kiếm ứng viên trong kho dữ liệu...")}</p>
          </div>
        ) : displayed.length === 0 ? (
          <div className="col-span-full py-20 bg-white rounded-3xl border border-gray-200 text-center text-gray-400">
            <Users className="w-12 h-12 mx-auto mb-2 opacity-40 text-emerald-600" aria-hidden="true" />
            <h3 className="text-base font-bold text-gray-800">
              {activeTab === "saved"
                ? t("talent_pool_saved_empty", "Bạn chưa lưu ứng viên nào")
                : t("talent_pool_036", "Không tìm thấy ứng viên phù hợp")}
            </h3>
            <p className="text-xs mt-1">{t("talent_pool_037", "Hãy thử nới lỏng bộ lọc tìm kiếm hoặc từ khóa.")}</p>
          </div>
        ) : (
          displayed.map((c) => {
            const fileUrl = c.pdfUrl || c.cvUrl;
            const saved_ = isSaved(c.id);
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
                        {c.openToWork && (
                          <span className="mt-1 inline-block bg-emerald-50 text-emerald-700 text-xs font-bold px-2 py-0.5 rounded-full">
                            {t("talent_pool_open_to_work", "Đang tìm việc")}
                          </span>
                        )}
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
                      href={fileUrl}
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
