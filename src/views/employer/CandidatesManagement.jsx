import { safeUrl } from "utils/safeUrl";
import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import applyingService from "services/applyingService";
import jobService from "services/jobService";
import { 
  ArrowLeft,
  Users, 
  Search, 
  Filter, 
  Eye, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  FileText, 
  Mail, 
  Phone, 
  Calendar, 
  Download, 
  ChevronRight, 
  MessageSquare, 
  ExternalLink,
  Briefcase,
  Star,
  UserCheck,
  Send,
  X
} from "lucide-react";

// Streamlined recruitment stages for clear presentation
const PIPELINE_COLUMNS = [
  { key: "SUBMITTED", label: "Mới nộp", color: "bg-blue-500", lightBg: "bg-blue-50", textColor: "text-blue-700" },
  { key: "VIEWED", label: "Đã xem CV", color: "bg-amber-500", lightBg: "bg-amber-50", textColor: "text-amber-700" },
  { key: "INTERVIEWING", label: "Mời phỏng vấn", color: "bg-indigo-500", lightBg: "bg-indigo-50", textColor: "text-indigo-700" },
  { key: "HIRED", label: "Trúng tuyển", color: "bg-emerald-600", lightBg: "bg-emerald-50", textColor: "text-emerald-700" },
  { key: "REJECTED", label: "Từ chối", color: "bg-red-500", lightBg: "bg-red-50", textColor: "text-red-700" }
];

const LEGACY_STAGE_LABELS = {
  SHORTLISTED: "Mời phỏng vấn",
  OFFERED: "Trúng tuyển",
};
const stageLabel = (key) =>
  PIPELINE_COLUMNS.find((c) => c.key === key)?.label || LEGACY_STAGE_LABELS[key] || key;

// AI CV-JD match (POST /score, api.md): level 0..2 from fixed cut points. matchScore only ranks CVs of one job
// (the list is sorted by it); it is not a percentage, so the badge shows the level.
const MATCH_LEVELS = ["Không phù hợp", "Có tiềm năng", "Phù hợp"];
const MATCH_LEVEL_CLS = ["bg-red-100 text-red-700", "bg-amber-100 text-amber-800", "bg-emerald-100 text-emerald-800"];

function MatchBadge({ app }) {
  const { t } = useTranslation();
  if (app.matchStatus === "PENDING") {
    return <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">{t("candidates_management_001", "AI đang chấm…")}</span>;
  }
  if (app.matchStatus === "FAILED") {
    return <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-gray-100 text-red-600">{t("candidates_management_002", "AI chấm lỗi")}</span>;
  }
  if (MATCH_LEVELS[app.matchLevel] == null) return null;
  return <span className={`text-xs font-black px-2 py-0.5 rounded-full whitespace-nowrap ${MATCH_LEVEL_CLS[app.matchLevel]}`}>AI: {t(`match_level_${app.matchLevel}`, MATCH_LEVELS[app.matchLevel])}</span>;
}

// Same order as the backend: AI level, then score; still scoring next; AI failed at the bottom.
const matchGroup = (c) => (c.matchStatus === "FAILED" ? 2 : c.matchScore == null ? 1 : 0);
const byMatch = (a, b) =>
  matchGroup(a) - matchGroup(b) || (b.matchLevel ?? -1) - (a.matchLevel ?? -1) || (b.matchScore ?? 0) - (a.matchScore ?? 0);

export default function CandidatesManagement() {
  const { postId } = useParams();
  const { t } = useTranslation();

  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [jobDetail, setJobDetail] = useState(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // In-modal Candidate & CV preview
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [internalNote, setInternalNote] = useState("");

  useEffect(() => {
    fetchCandidatesData();
  }, [postId]);

  const fetchCandidatesData = async () => {
    setLoading(true);
    try {
      // Applications of one job post, ranked by the backend (best AI fit first, AI failures last).
      const [jobRes, appsRes] = await Promise.all([
        jobService.getEmployerJobDetail(postId).catch(() => null),
        applyingService.getApplicationsByJobId(postId, 0, 50).catch(() => null)
      ]);
      if (jobRes) setJobDetail(jobRes);
      const data = appsRes?.data?.data || appsRes?.data?.result || appsRes?.data || appsRes;
      const apps = data?.content || (Array.isArray(data) ? data : []);

      setCandidates(apps);
    } catch (error) {
      console.error("Lỗi khi tải ứng viên:", error);
    } finally {
      setLoading(false);
    }
  };

  // Mở modal chi tiết hồ sơ + gọi API detail để lấy presigned cvUrl và tự chuyển SUBMITTED -> VIEWED (TC-14)
  const handleSelectCandidate = async (candidate) => {
    setSelectedCandidate(candidate);
    setInternalNote(candidate.note || "");
    if (!candidate?.id) return;
    try {
      const res = await applyingService.getApplicationDetail(candidate.id);
      const detail = res?.data?.data || res?.data?.result || res?.data;
      if (detail && detail.id) {
        setCandidates((prev) =>
          prev.map((c) => (c.id === detail.id ? { ...c, ...detail, skills: detail.skills?.length ? detail.skills : c.skills } : c))
        );
        setSelectedCandidate((prev) =>
          prev && prev.id === detail.id ? { ...prev, ...detail, skills: detail.skills?.length ? detail.skills : prev.skills } : prev
        );
      }
    } catch (err) {
      console.warn("Không tải được chi tiết đơn ứng tuyển:", err);
    }
  };

  // Filter candidates
  const filteredCandidates = candidates.filter(c => {
    const matchesSearch = !searchQuery.trim() || 
      c.candidateName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.candidateHeadline?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  }).sort(byMatch);

  // Update Status
  const handleUpdateStatus = async (candidateId, newStatus) => {
    const candidate = candidates.find(c => c.id === candidateId);
    if (!candidate) return;

    try {
      await applyingService.updateStatus(candidateId, newStatus, internalNote || "");
    } catch (e) {
      // local fallback
    }

    setCandidates(prev => prev.map(c => c.id === candidateId ? { ...c, status: newStatus } : c));
    if (selectedCandidate?.id === candidateId) {
      setSelectedCandidate(prev => ({ ...prev, status: newStatus }));
    }

    toast.success(t("candidates_management_004", "Đã chuyển ứng viên {{v0}} sang trạng thái: {{v1}}", { v0: candidate.candidateName, v1: t(`stage_${newStatus}`, newStatus) }));
  };

  return (
    <div className="space-y-6 pb-20">
      
      {/* Top Banner & Header */}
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
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            {jobDetail?.title ? `${t("candidates_management_006", "CV ứng tuyển")} — ${jobDetail.title}` : t("candidates_management_006", "CV ứng tuyển")}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {t("candidates_management_007", "Sắp xếp theo độ phù hợp AI (cao → thấp).")}
          </p>
        </div>

        {/* View Mode Toggle & Actions */}
        <div className="flex flex-shrink-0 flex-wrap items-center gap-3 [&_a]:whitespace-nowrap [&_button]:whitespace-nowrap">
          <Link
            to={postId ? `/employer/talent-pool?postId=${postId}` : "/employer/talent-pool"}
            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-1.5"
          >
            <Star className="w-4 h-4 text-amber-500" />
            <span>{t("candidates_management_009", "Gợi ý từ Kho tài năng")}</span>
          </Link>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("candidates_management_010", "Tìm theo tên ứng viên, email, trường học, kỹ năng...")}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-gray-50 border border-gray-200 text-gray-700 text-xs font-bold rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option value="ALL">{t("candidates_management_011", "Tất cả giai đoạn (")}{candidates.length})</option>
            {PIPELINE_COLUMNS.map(col => (
              <option key={col.key} value={col.key}>
                {t(`stage_${col.key}`, col.label)} ({candidates.filter(c => c.status === col.key).length})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ================= RANKED CV LIST ================= */}
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 uppercase font-semibold border-b border-gray-100">
                <tr>
                  <th className="px-4 py-4 w-10">#</th>
                  <th className="px-6 py-4">{t("candidates_management_013", "Ứng viên")}</th>
                  <th className="px-6 py-4">{t("candidates_management_015", "Trạng thái tuyển dụng")}</th>
                  <th className="px-6 py-4">{t("candidates_management_016", "Kỹ năng & Điểm số")}</th>
                  <th className="px-6 py-4">{t("candidates_management_017", "Thời gian nộp")}</th>
                  <th className="px-6 py-4 text-right">{t("candidates_management_018", "Thao tác")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-gray-500">
                      <i className="fas fa-circle-notch fa-spin mb-2 text-2xl text-emerald-600" />
                      <p className="text-sm">{t("candidates_management_loading", "Đang tải danh sách ứng viên...")}</p>
                    </td>
                  </tr>
                ) : filteredCandidates.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-gray-500">
                      <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
                      <p className="text-sm font-semibold text-gray-700">{t("candidates_management_empty", "Chưa có hồ sơ ứng tuyển nào cho tin này")}</p>
                    </td>
                  </tr>
                ) : filteredCandidates.map((candidate, idx) => (
                  <tr key={candidate.id} className="hover:bg-gray-50/80 transition">
                    <td className="px-4 py-4 font-black text-gray-400">{idx + 1}</td>

                    {/* Candidate Info */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={candidate.candidateAvatar || "https://i.pinimg.com/736x/8b/16/7a/8b167af653c2399dd93b952a48740620.jpg"}
                          alt={candidate.candidateName}
                          className="w-10 h-10 rounded-full object-cover border border-gray-200"
                        />
                        <div>
                          <button
                            onClick={() => handleSelectCandidate(candidate)}
                            className="font-bold text-gray-900 text-sm hover:text-emerald-600 transition block text-left"
                          >
                            {candidate.candidateName}
                          </button>
                          <span className="text-gray-400 text-xs block">{candidate.email || candidate.candidateHeadline || ""}</span>
                        </div>
                      </div>
                    </td>

                    {/* Stage selector */}
                    <td className="px-6 py-4">
                      <select
                        value={PIPELINE_COLUMNS.some((col) => col.key === candidate.status) ? candidate.status : "INTERVIEWING"}
                        onChange={(e) => handleUpdateStatus(candidate.id, e.target.value)}
                        className="bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1 text-xs font-bold text-gray-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      >
                        {PIPELINE_COLUMNS.map(col => (
                          <option key={col.key} value={col.key}>{col.label}</option>
                        ))}
                      </select>
                    </td>

                    {/* Skills & GPA */}
                    <td className="px-6 py-4">
                      <div className="mb-1 flex items-center gap-2">
                        <MatchBadge app={candidate} />
                        {candidate.matchScore != null && (
                          <span className="font-bold text-gray-700">{t("candidates_management_score", "Điểm")}: {Number(candidate.matchScore).toFixed(2)}</span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1 mb-1">
                        {candidate.skills?.map((sk, idx) => (
                          <span key={idx} className="bg-emerald-50 text-emerald-700 text-xs font-bold px-2 py-0.5 rounded">
                            {sk}
                          </span>
                        ))}
                      </div>
                      {candidate.gpa && (
                        <span className="text-xs text-gray-500 font-semibold">GPA: {candidate.gpa}</span>
                      )}
                    </td>

                    {/* Applied Date */}
                    <td className="px-6 py-4 text-gray-500">
                      {new Date(candidate.appliedAt).toLocaleDateString("vi-VN")}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleSelectCandidate(candidate)}
                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold px-3 py-1.5 rounded-xl transition inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Xem CV</span>
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      {/* ================= MODAL XEM CHI TIẾT CV & PROFILE ================= */}
      {selectedCandidate && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] shadow-2xl border border-gray-100 flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white">
              <div className="flex items-center gap-4">
                <img
                  src={selectedCandidate.candidateAvatar || "https://i.pinimg.com/736x/8b/16/7a/8b167af653c2399dd93b952a48740620.jpg"}
                  alt={selectedCandidate.candidateName}
                  className="w-14 h-14 rounded-2xl object-cover border-2 border-emerald-500 shadow-md"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-bold text-gray-900">{selectedCandidate.candidateName}</h3>
                    <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
                      {stageLabel(selectedCandidate.status)}
                    </span>
                    <MatchBadge app={selectedCandidate} />
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{selectedCandidate.candidateHeadline}</p>
                </div>
              </div>

              <button
                onClick={() => setSelectedCandidate(null)}
                className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              
              {/* Contact & Meta */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-2xl text-xs">
                <div>
                  <span className="text-gray-400 block mb-0.5 uppercase tracking-wider font-bold text-xs">Email</span>
                  {selectedCandidate.email ? (
                    <a href={`mailto:${selectedCandidate.email}`} className="font-semibold text-emerald-700 hover:underline flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5" /> {selectedCandidate.email}
                    </a>
                  ) : (
                    <span className="font-semibold text-gray-500 flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-gray-400" /> —
                    </span>
                  )}
                </div>
                <div>
                  <span className="text-gray-400 block mb-0.5 uppercase tracking-wider font-bold text-xs">{t("candidates_management_019", "Số điện thoại")}</span>
                  <span className="font-semibold text-gray-800 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-gray-400" /> {selectedCandidate.phone || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block mb-0.5 uppercase tracking-wider font-bold text-xs">{t("candidates_management_020", "Ngày nộp đơn")}</span>
                  <span className="font-semibold text-gray-800 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" /> {new Date(selectedCandidate.appliedAt).toLocaleDateString("vi-VN")}
                  </span>
                </div>
              </div>

              {/* Cover letter */}
              {selectedCandidate.coverLetter && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">{t("candidates_management_021", "Thư giới thiệu")}</h4>
                  <div className="p-4 bg-gray-50 rounded-2xl text-xs text-gray-700 leading-relaxed italic border border-gray-100">
                    "{selectedCandidate.coverLetter}"
                  </div>
                </div>
              )}

              {/* AI match explanation (pipeline GNN, no LLM) */}
              {selectedCandidate.matchExplanation && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                    {t("candidates_management_022", "Đánh giá AI")}{selectedCandidate.matchLevel != null && ` — ${t(`match_level_${selectedCandidate.matchLevel}`, MATCH_LEVELS[selectedCandidate.matchLevel])}`}
                  </h4>
                  <pre className="p-4 bg-gray-50 rounded-2xl text-xs text-gray-700 leading-relaxed border border-gray-100 whitespace-pre-wrap font-sans max-h-72 overflow-y-auto">
                    {selectedCandidate.matchExplanation}
                  </pre>
                </div>
              )}

              {/* Skills */}
              {selectedCandidate.skills && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">{t("candidates_management_023", "Kỹ năng nổi bật")}</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedCandidate.skills.map((sk, idx) => (
                      <span key={idx} className="bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-xs px-3 py-1 rounded-xl">
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Embedded CV Document Preview Box */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-emerald-600" />
                    {t("candidates_management_024", "CV đính kèm")}
                  </h4>
                  {selectedCandidate.cvUrl && (
                    <div className="flex items-center gap-3">
                      <a
                        href={safeUrl(selectedCandidate.cvUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-bold text-emerald-600 hover:underline flex items-center gap-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> {t("candidates_management_028", "Mở CV trong tab mới")}
                      </a>
                      <a
                        href={safeUrl(selectedCandidate.cvUrl)}
                        download
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-bold text-emerald-600 hover:underline flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" /> {t("candidates_management_025", "Tải về máy")}
                      </a>
                    </div>
                  )}
                </div>

                {selectedCandidate.cvUrl ? (
                  <div className="border border-gray-200 rounded-2xl overflow-hidden bg-slate-900 h-96">
                    <iframe
                      title={`CV - ${selectedCandidate.candidateName}`}
                      src={safeUrl(selectedCandidate.cvUrl)}
                      className="w-full h-full bg-white"
                    />
                  </div>
                ) : (
                  <div className="border border-gray-200 rounded-2xl overflow-hidden bg-slate-900 h-56 flex flex-col items-center justify-center text-white relative">
                    <FileText className="w-12 h-12 text-emerald-400 mb-2 opacity-80" />
                    <p className="text-sm font-bold">{t("candidates_management_no_cv_file", "Không có tệp CV đính kèm hoặc đang tải liên kết CV...")}</p>
                  </div>
                )}
              </div>

              {/* Internal HR Note */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">{t("candidates_management_029", "Ghi chú nội bộ")}</h4>
                <textarea
                  rows={3}
                  value={internalNote}
                  onChange={(e) => setInternalNote(e.target.value)}
                  placeholder={t("candidates_management_030", "Nhập đánh giá nhanh của HR về ứng viên (ví dụ: Phù hợp technical round 1, mong muốn mức lương 25M...)")}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
                />
              </div>

            </div>

            {/* Modal Footer / Stage Progression */}
            <div className="p-6 border-t border-gray-100 bg-gray-50/70 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-xs font-bold text-gray-700 uppercase">{t("candidates_management_031", "Chuyển sang:")}</span>
                <select
                  value={PIPELINE_COLUMNS.some((col) => col.key === selectedCandidate.status) ? selectedCandidate.status : "INTERVIEWING"}
                  onChange={(e) => handleUpdateStatus(selectedCandidate.id, e.target.value)}
                  className="bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs font-bold text-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {PIPELINE_COLUMNS.map(col => (
                    <option key={col.key} value={col.key}>{col.label}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedCandidate(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-200 transition"
                >
                  {t("candidates_management_032", "Đóng")}
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
