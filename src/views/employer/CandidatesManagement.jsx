import { safeUrl } from "utils/safeUrl";
import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import applyingService from "services/applyingService";
import jobService from "services/jobService";
import { 
  Users, 
  Search, 
  Filter, 
  Kanban, 
  Table as TableIcon, 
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

// Standard recruitment stages
const PIPELINE_COLUMNS = [
  { key: "SUBMITTED", label: "Mới nộp", color: "bg-blue-500", lightBg: "bg-blue-50", textColor: "text-blue-700" },
  { key: "VIEWED", label: "Đã xem CV", color: "bg-amber-500", lightBg: "bg-amber-50", textColor: "text-amber-700" },
  { key: "SHORTLISTED", label: "Sơ tuyển / Phù hợp", color: "bg-purple-500", lightBg: "bg-purple-50", textColor: "text-purple-700" },
  { key: "INTERVIEWING", label: "Phỏng vấn", color: "bg-indigo-500", lightBg: "bg-indigo-50", textColor: "text-indigo-700" },
  { key: "OFFERED", label: "Gửi Offer", color: "bg-teal-500", lightBg: "bg-teal-50", textColor: "text-teal-700" },
  { key: "HIRED", label: "Đã trúng tuyển", color: "bg-emerald-600", lightBg: "bg-emerald-50", textColor: "text-emerald-700" },
  { key: "REJECTED", label: "Từ chối", color: "bg-red-500", lightBg: "bg-red-50", textColor: "text-red-700" }
];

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

export default function CandidatesManagement() {
  const { postId } = useParams();
  const { t } = useTranslation();

  const [viewMode, setViewMode] = useState("kanban"); // "kanban" | "table"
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
      let apps = [];
      if (postId) {
        // Fetch candidates for specific post
        const [jobRes, appsRes] = await Promise.all([
          jobService.getEmployerJobDetail(postId).catch(() => null),
          applyingService.getApplicationsByJobId(postId, 0, 50).catch(() => null)
        ]);
        if (jobRes) setJobDetail(jobRes);
        const data = appsRes?.data?.data || appsRes?.data?.result || appsRes?.data || appsRes;
        apps = data?.content || (Array.isArray(data) ? data : []);
      } else {
        // Fetch all applications
        const res = await applyingService.getAllEmployerApplications(0, 100).catch(() => null);
        const data = res?.data?.data || res?.data?.result || res?.data || res;
        apps = data?.content || (Array.isArray(data) ? data : []);
      }

      // Enrich candidate data if needed
      // Dev only: sample applicants so the board can be seen without data. Real employers see an empty board.
      if (import.meta.env.DEV && (!apps || apps.length === 0)) {
        apps = [
          {
            id: "app-101",
            studentId: "stu-1",
            studentName: "Nguyễn Văn Hùng",
            studentAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
            studentHeadline: "Nhân viên kinh doanh B2B • 2 năm ngành thiết bị văn phòng",
            email: "hung.nguyen@example.com",
            phone: "0900 000 101",
            jobTitle: jobDetail?.title || t("candidates_management_003", "Nhân viên kinh doanh"),
            jobPostId: postId || "job-1",
            status: "SUBMITTED",
            appliedAt: "2025-06-18T10:30:00Z",
            cvUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
            coverLetter: "Em đã có 2 năm bán thiết bị văn phòng cho doanh nghiệp, đạt 115% chỉ tiêu năm 2024 và tự xây danh sách khách hàng hơn 80 công ty.",
            skills: ["Bán hàng B2B", "Đàm phán", "CRM", "Microsoft Excel"],
            gpa: "3.10 / 4.0",
            experienceYears: "2 năm"
          },
          {
            id: "app-102",
            studentId: "stu-2",
            studentName: "Trần Thị Mai Phương",
            studentAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
            studentHeadline: "Tư vấn bán hàng bán lẻ • Cửa hàng mỹ phẩm",
            email: "phuong.tran@example.com",
            phone: "0900 000 102",
            jobTitle: jobDetail?.title || t("candidates_management_003", "Nhân viên kinh doanh"),
            jobPostId: postId || "job-1",
            status: "VIEWED",
            appliedAt: "2025-06-17T14:15:00Z",
            cvUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
            coverLetter: "Em làm tư vấn tại cửa hàng mỹ phẩm 3 năm, phụ trách khách hàng thân thiết và đào tạo nhân viên mới.",
            skills: ["Tư vấn bán hàng", "Chăm sóc khách hàng", "Trưng bày sản phẩm"],
            gpa: "3.30 / 4.0",
            experienceYears: "3 năm"
          },
          {
            id: "app-103",
            studentId: "stu-3",
            studentName: "Lê Minh Tuấn",
            studentAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
            studentHeadline: "Telesales • Bảo hiểm và tài chính tiêu dùng",
            email: "tuan.le@example.com",
            phone: "0900 000 103",
            jobTitle: jobDetail?.title || t("candidates_management_003", "Nhân viên kinh doanh"),
            jobPostId: postId || "job-1",
            status: "INTERVIEW",
            appliedAt: "2025-06-15T09:00:00Z",
            cvUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
            coverLetter: "Em thực hiện trung bình 120 cuộc gọi mỗi ngày, tỉ lệ chốt hợp đồng 9%, quen làm việc theo KPI tuần.",
            skills: ["Telesales", "Xử lý từ chối", "CRM"],
            gpa: "2.95 / 4.0",
            experienceYears: "1.5 năm"
          },
          {
            id: "app-104",
            studentId: "stu-4",
            studentName: "Phạm Hải Đăng",
            studentAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
            studentHeadline: "Chuyên viên Marketing • Chuyển sang mảng kinh doanh",
            email: "dang.pham@example.com",
            phone: "0900 000 104",
            jobTitle: jobDetail?.title || t("candidates_management_003", "Nhân viên kinh doanh"),
            jobPostId: postId || "job-1",
            status: "SUBMITTED",
            appliedAt: "2025-06-14T16:45:00Z",
            cvUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
            coverLetter: "Em làm marketing 2 năm và muốn chuyển sang kinh doanh trực tiếp; đã hỗ trợ đội sale lên kịch bản và tài liệu chào hàng.",
            skills: ["Digital Marketing", "Content Marketing", "Thuyết trình"],
            gpa: "3.45 / 4.0",
            experienceYears: "2 năm"
          },
          {
            id: "app-105",
            studentId: "stu-5",
            studentName: "Hoàng Bích Ngọc",
            studentAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
            studentHeadline: "Trưởng nhóm chăm sóc khách hàng • Thương mại điện tử",
            email: "ngoc.hoang@example.com",
            phone: "0900 000 105",
            jobTitle: jobDetail?.title || t("candidates_management_003", "Nhân viên kinh doanh"),
            jobPostId: postId || "job-1",
            status: "OFFERED",
            appliedAt: "2025-06-12T11:20:00Z",
            cvUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
            coverLetter: "Em quản lý nhóm 8 nhân viên CSKH, giữ tỉ lệ hài lòng trên 92% và từng phụ trách upsell gói dịch vụ cho khách cũ.",
            skills: ["Chăm sóc khách hàng", "Quản lý nhóm", "Upsell", "Zendesk"],
            gpa: "3.60 / 4.0",
            experienceYears: "4 năm"
          },
          {
            id: "app-106",
            studentId: "stu-6",
            studentName: "Đỗ Quốc Bảo",
            studentAvatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80",
            studentHeadline: "Giám sát bán hàng khu vực • Ngành hàng tiêu dùng",
            email: "bao.do@example.com",
            phone: "0900 000 106",
            jobTitle: jobDetail?.title || t("candidates_management_003", "Nhân viên kinh doanh"),
            jobPostId: postId || "job-1",
            status: "HIRED",
            appliedAt: "2025-06-05T08:30:00Z",
            cvUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
            coverLetter: "Đã trúng tuyển và ký hợp đồng thử việc ngày 01/07.",
            skills: ["Quản lý kênh phân phối", "Giám sát bán hàng", "Lập kế hoạch doanh số"],
            gpa: "3.20 / 4.0",
            experienceYears: "5 năm"
          }
        ];
      }

      setCandidates(apps);
    } catch (error) {
      console.error("Lỗi khi tải ứng viên:", error);
    } finally {
      setLoading(false);
    }
  };

  // Filter candidates
  const filteredCandidates = candidates.filter(c => {
    const matchesSearch = !searchQuery.trim() || 
      c.studentName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.studentHeadline?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  }).sort((a, b) => (b.matchScore ?? -1) - (a.matchScore ?? -1)); // best AI match first, unscored last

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

    toast.success(t("candidates_management_004", "Đã chuyển ứng viên {{v0}} sang trạng thái: {{v1}}", { v0: candidate.studentName, v1: t(`stage_${newStatus}`, newStatus) }));
  };

  return (
    <div className="space-y-6 pb-20">
      
      {/* Top Banner & Header */}
      <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-0.5 rounded-full uppercase">
              Application Tracking System (ATS)
            </span>
            {postId && jobDetail && (
              <span className="bg-gray-100 text-gray-700 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                {t("candidates_management_005", "Vị trí:")} {jobDetail.title}
              </span>
            )}
          </div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            {t("candidates_management_006", "Quản lý hồ sơ ứng viên tuyển dụng")}
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            {t("candidates_management_007", "Theo dõi tiến trình phễu tuyển dụng theo 7 bước chuẩn: Mới nộp → Xem xét → Phỏng vấn → Offer → Trúng tuyển")}
          </p>
        </div>

        {/* View Mode Toggle & Actions */}
        <div className="flex items-center gap-3">
          <div className="bg-gray-100 p-1 rounded-2xl flex items-center gap-1 border border-gray-200">
            <button
              onClick={() => setViewMode("kanban")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                viewMode === "kanban"
                  ? "bg-white text-emerald-700 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              <span>Pipeline Kanban</span>
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                viewMode === "table"
                  ? "bg-white text-emerald-700 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>{t("candidates_management_008", "Dạng Bảng")}</span>
            </button>
          </div>

          <Link
            to="/employer/talent-pool"
            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-1.5"
          >
            <Star className="w-4 h-4 text-amber-500" />
            <span>{t("candidates_management_009", "Kho ứng viên tiềm năng")}</span>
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

      {/* ================= VIEW 1: KANBAN PIPELINE BOARD ================= */}
      {viewMode === "kanban" && (
        <div className="overflow-x-auto pb-4">
          <div className="flex gap-4 min-w-[1400px]">
            {PIPELINE_COLUMNS.map((column) => {
              const stageCandidates = filteredCandidates.filter(c => c.status === column.key);

              return (
                <div
                  key={column.key}
                  className="flex-1 bg-gray-100/70 border border-gray-200 rounded-3xl p-4 flex flex-col min-h-[600px]"
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-200/80">
                    <div className="flex items-center gap-2">
                      <span className={`w-3 h-3 rounded-full ${column.color}`}></span>
                      <h3 className="font-bold text-gray-800 text-xs uppercase tracking-wider">
                        {t(`stage_${column.key}`, column.label)}
                      </h3>
                    </div>
                    <span className="bg-white text-gray-700 text-xs font-black px-2 py-0.5 rounded-full border border-gray-200 shadow-sm">
                      {stageCandidates.length}
                    </span>
                  </div>

                  {/* Candidate Cards List */}
                  <div className="space-y-3 flex-1 overflow-y-auto pr-1">
                    {stageCandidates.length === 0 ? (
                      <div className="h-40 flex items-center justify-center text-center text-gray-400 text-xs border-2 border-dashed border-gray-200 rounded-2xl p-4">
                        {t("candidates_management_012", "Chưa có ứng viên ở giai đoạn này")}
                      </div>
                    ) : (
                      stageCandidates.map((candidate) => (
                        <div
                          key={candidate.id}
                          onClick={() => setSelectedCandidate(candidate)}
                          className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm hover:shadow-md hover:border-emerald-400 transition cursor-pointer group"
                        >
                          <div className="flex items-start gap-3 mb-2">
                            <img
                              src={candidate.studentAvatar || "https://i.pinimg.com/736x/8b/16/7a/8b167af653c2399dd93b952a48740620.jpg"}
                              alt={candidate.studentName}
                              className="w-10 h-10 rounded-full object-cover border border-gray-200 flex-shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <h4 className="font-bold text-gray-900 text-sm group-hover:text-emerald-600 transition truncate">
                                {candidate.studentName}
                              </h4>
                              <p className="text-xs text-gray-500 truncate">
                                {candidate.studentHeadline || t("candidates_management_013", "Ứng viên")}
                              </p>
                            </div>
                            <MatchBadge app={candidate} />
                          </div>

                          {/* Skills tags */}
                          {candidate.skills && candidate.skills.length > 0 && (
                            <div className="flex flex-wrap gap-1 my-2">
                              {candidate.skills.slice(0, 3).map((sk, idx) => (
                                <span key={idx} className="bg-gray-100 text-gray-600 text-xs font-semibold px-2 py-0.5 rounded-md">
                                  {sk}
                                </span>
                              ))}
                              {candidate.skills.length > 3 && (
                                <span className="text-xs text-gray-400 font-semibold px-1 py-0.5">
                                  +{candidate.skills.length - 3}
                                </span>
                              )}
                            </div>
                          )}

                          {/* Quick Bottom Info & Stage Selector */}
                          <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-gray-400" />
                              {new Date(candidate.appliedAt).toLocaleDateString("vi-VN")}
                            </span>
                            <span className="text-emerald-600 font-bold group-hover:underline">
                              Xem CV →
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= VIEW 2: TABLE VIEW ================= */}
      {viewMode === "table" && (
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 uppercase font-semibold border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4">{t("candidates_management_013", "Ứng viên")}</th>
                  <th className="px-6 py-4">{t("candidates_management_014", "Vị trí ứng tuyển")}</th>
                  <th className="px-6 py-4">{t("candidates_management_015", "Trạng thái tuyển dụng")}</th>
                  <th className="px-6 py-4">{t("candidates_management_016", "Kỹ năng & Điểm số")}</th>
                  <th className="px-6 py-4">{t("candidates_management_017", "Thời gian nộp")}</th>
                  <th className="px-6 py-4 text-right">{t("candidates_management_018", "Thao tác")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredCandidates.map((candidate) => (
                  <tr key={candidate.id} className="hover:bg-gray-50/80 transition">
                    
                    {/* Candidate Info */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={candidate.studentAvatar || "https://i.pinimg.com/736x/8b/16/7a/8b167af653c2399dd93b952a48740620.jpg"}
                          alt={candidate.studentName}
                          className="w-10 h-10 rounded-full object-cover border border-gray-200"
                        />
                        <div>
                          <button
                            onClick={() => setSelectedCandidate(candidate)}
                            className="font-bold text-gray-900 text-sm hover:text-emerald-600 transition block text-left"
                          >
                            {candidate.studentName}
                          </button>
                          <span className="text-gray-400 text-xs block">{candidate.email}</span>
                        </div>
                      </div>
                    </td>

                    {/* Job Title */}
                    <td className="px-6 py-4 font-semibold text-gray-700">
                      {candidate.jobTitle}
                    </td>

                    {/* Stage selector */}
                    <td className="px-6 py-4">
                      <select
                        value={candidate.status}
                        onChange={(e) => handleUpdateStatus(candidate.id, e.target.value)}
                        className="bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1 text-xs font-bold text-gray-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      >
                        {PIPELINE_COLUMNS.map(col => (
                          <option key={col.key} value={col.key}>{t(`stage_${col.key}`, col.label)}</option>
                        ))}
                      </select>
                    </td>

                    {/* Skills & GPA */}
                    <td className="px-6 py-4">
                      <div className="mb-1"><MatchBadge app={candidate} /></div>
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
                        onClick={() => setSelectedCandidate(candidate)}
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
      )}

      {/* ================= MODAL XEM CHI TIẾT CV & PROFILE ================= */}
      {selectedCandidate && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] shadow-2xl border border-gray-100 flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white">
              <div className="flex items-center gap-4">
                <img
                  src={selectedCandidate.studentAvatar || "https://i.pinimg.com/736x/8b/16/7a/8b167af653c2399dd93b952a48740620.jpg"}
                  alt={selectedCandidate.studentName}
                  className="w-14 h-14 rounded-2xl object-cover border-2 border-emerald-500 shadow-md"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-bold text-gray-900">{selectedCandidate.studentName}</h3>
                    <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
                      {selectedCandidate.status}
                    </span>
                    <MatchBadge app={selectedCandidate} />
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{selectedCandidate.studentHeadline}</p>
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
                  <a href={`mailto:${selectedCandidate.email}`} className="font-semibold text-emerald-700 hover:underline flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5" /> {selectedCandidate.email}
                  </a>
                </div>
                <div>
                  <span className="text-gray-400 block mb-0.5 uppercase tracking-wider font-bold text-xs">{t("candidates_management_019", "Số điện thoại")}</span>
                  <span className="font-semibold text-gray-800 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-gray-400" /> {selectedCandidate.phone || "0912 345 678"}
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
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">{t("candidates_management_021", "Thư giới thiệu (Cover Letter)")}</h4>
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
                    {t("candidates_management_024", "Bản CV ứng tuyển đính kèm (CV Preview)")}
                  </h4>
                  <a
                    href={safeUrl(selectedCandidate.cvUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-emerald-600 hover:underline flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" /> {t("candidates_management_025", "Tải về máy")}
                  </a>
                </div>

                <div className="border border-gray-200 rounded-2xl overflow-hidden bg-slate-900 h-96 flex flex-col items-center justify-center text-white relative">
                  <FileText className="w-16 h-16 text-emerald-400 mb-3 opacity-80" />
                  <p className="text-sm font-bold">{t("candidates_management_026", "Xem trước tài liệu CV của")} {selectedCandidate.studentName}</p>
                  <p className="text-xs text-gray-400 mt-1">{t("candidates_management_027", "Định dạng PDF chuẩn hóa từ hệ thống CV Builder PTIT")}</p>
                  <a
                    href={safeUrl(selectedCandidate.cvUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow transition flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>{t("candidates_management_028", "Mở CV trong tab mới")}</span>
                  </a>
                </div>
              </div>

              {/* Internal HR Note */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">{t("candidates_management_029", "Ghi chú nội bộ tuyển dụng (Internal Note)")}</h4>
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
                  value={selectedCandidate.status}
                  onChange={(e) => handleUpdateStatus(selectedCandidate.id, e.target.value)}
                  className="bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs font-bold text-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {PIPELINE_COLUMNS.map(col => (
                    <option key={col.key} value={col.key}>{t(`stage_${col.key}`, col.label)}</option>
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
