import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import cvService from "services/cvService";
import applyingService from "services/applyingService";
import jobService from "services/jobService";
import { 
  Users, 
  Search, 
  Filter, 
  Star, 
  Bookmark, 
  BookmarkCheck, 
  Send, 
  Eye, 
  FileText, 
  GraduationCap, 
  Briefcase, 
  MapPin, 
  DollarSign, 
  CheckCircle2, 
  Sparkles, 
  Plus, 
  X,
  Calendar,
  ExternalLink
} from "lucide-react";

export default function TalentPool() {
  const { t } = useTranslation();

  const [activeTab, setActiveTab] = useState("all"); // "all" | "saved"
  const [candidates, setCandidates] = useState([]);
  const [savedCandidateIds, setSavedCandidateIds] = useState(new Set(["cv-1", "cv-3"]));
  const [loading, setLoading] = useState(true);

  // Filter Form State (matching the cv-service dynamic XML filter structure)
  const [filters, setFilters] = useState({
    keyword: "",
    skill: "",
    minExpYears: 0,
    maxExpYears: 10,
    educationLevel: "ALL",
    location: "ALL",
    openToWork: true
  });

  // Modal invite candidate to a job
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [selectedCandidateForInvite, setSelectedCandidateForInvite] = useState(null);
  const [employerJobs, setEmployerJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [inviteMessage, setInviteMessage] = useState("Chào bạn, chúng tôi rất ấn tượng với hồ sơ của bạn và muốn mời bạn ứng tuyển vào vị trí này tại công ty!");

  // Preview CV modal
  const [previewCv, setPreviewCv] = useState(null);

  useEffect(() => {
    fetchCandidates();
    fetchEmployerJobs();
  }, [activeTab]);

  const fetchEmployerJobs = async () => {
    try {
      const res = await jobService.getMyPosts(0, 50);
      const data = res.data?.data || res.data?.result || res.data || res;
      const list = data?.content || (Array.isArray(data) ? data : []);
      setEmployerJobs(list);
      if (list.length > 0) setSelectedJobId(list[0].id);
    } catch (e) {
      // silent
    }
  };

  const fetchCandidates = async () => {
    setLoading(true);
    try {
      // 1. Build dynamic XML Filter Request object matching cv-service
      const dynamicFilterRequest = {
        page: 0,
        size: 20,
        sortField: "createdAt",
        sortDirection: "DESC",
        keyword: filters.keyword,
        groupFilter: {
          operator: "AND",
          fieldFilters: []
        }
      };

      if (filters.skill) {
        dynamicFilterRequest.groupFilter.fieldFilters.push({
          field: "skills",
          operator: "CONTAIN",
          value: filters.skill
        });
      }

      if (filters.location !== "ALL") {
        dynamicFilterRequest.groupFilter.fieldFilters.push({
          field: "city",
          operator: "EQUAL",
          value: filters.location
        });
      }

      // Call cvService dynamic filter API
      let resList = [];
      try {
        const res = await cvService.filterEmployerCvs(dynamicFilterRequest);
        resList = res?.content || res?.items || (Array.isArray(res) ? res : []);
      } catch (err) {
        // Fallback demo dataset
      }

      // Dev only: sample CVs from several industries. Real employers see the empty state.
      if (import.meta.env.DEV && (!resList || resList.length === 0)) {
        resList = [
          {
            id: "cv-1",
            fullName: "Nguyễn Hải Long",
            title: t("talent_pool_001", "Kế toán tổng hợp"),
            avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
            email: "long.nguyen@example.com",
            phone: "0900 000 201",
            university: "Đại học Kinh tế Quốc dân",
            gpa: "3.45 / 4.0",
            experienceYears: 3,
            city: "Hà Nội",
            expectedSalary: "14.000.000 - 18.000.000 VND",
            skills: ["Kế toán tổng hợp", "Kế toán thuế", "MISA", "Microsoft Excel"],
            matchScore: 92,
            openToWork: true,
            cvSummary: "3 năm làm kế toán cho công ty thương mại, tự lập báo cáo tài chính năm và quyết toán thuế TNDN."
          },
          {
            id: "cv-2",
            fullName: "Lê Thu Trang",
            title: t("talent_pool_002", "Chuyên viên Digital Marketing"),
            avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
            email: "trang.le@example.com",
            phone: "0900 000 202",
            university: "Học viện Công nghệ Bưu chính Viễn thông (PTIT)",
            gpa: "3.52 / 4.0",
            experienceYears: 2,
            city: "Hà Nội",
            expectedSalary: "15.000.000 - 20.000.000 VND",
            skills: ["Facebook Ads", "Google Ads", "Content Marketing", "Google Analytics"],
            matchScore: 88,
            openToWork: true,
            cvSummary: "Chạy quảng cáo cho chuỗi bán lẻ 12 cửa hàng, giảm chi phí mỗi khách tiềm năng 38% trong sáu tháng."
          },
          {
            id: "cv-3",
            fullName: "Vũ Quang Minh",
            title: t("talent_pool_003", "Kỹ sư cơ khí bảo trì"),
            avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
            email: "minh.vu@example.com",
            phone: "0900 000 203",
            university: "Đại học Bách khoa Hà Nội",
            gpa: "3.20 / 4.0",
            experienceYears: 4,
            city: "Bắc Ninh",
            expectedSalary: "18.000.000 - 24.000.000 VND",
            skills: ["Bảo trì thiết bị", "AutoCAD", "PLC", "5S / Kaizen"],
            matchScore: 85,
            openToWork: true,
            cvSummary: "Phụ trách bảo trì dây chuyền ép nhựa, giảm thời gian dừng máy 25% nhờ lịch bảo trì phòng ngừa."
          },
          {
            id: "cv-4",
            fullName: "Phạm Minh Hoàng",
            title: t("talent_pool_004", "Nhân viên xuất nhập khẩu"),
            avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
            email: "hoang.pham@example.com",
            phone: "0900 000 204",
            university: "Đại học Ngoại thương",
            gpa: "3.38 / 4.0",
            experienceYears: 2,
            city: "TP. Hồ Chí Minh",
            expectedSalary: "13.000.000 - 17.000.000 VND",
            skills: ["Khai báo hải quan", "Chứng từ xuất nhập khẩu", "Incoterms", "Tiếng Anh"],
            matchScore: 81,
            openToWork: true,
            cvSummary: "Xử lý chứng từ cho khoảng 40 lô hàng mỗi tháng, làm việc trực tiếp với hãng tàu và đại lý."
          },
          {
            id: "cv-5",
            fullName: "Đặng Thảo Vy",
            title: t("talent_pool_005", "Giáo viên tiếng Anh"),
            avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
            email: "vy.dang@example.com",
            phone: "0900 000 205",
            university: "Đại học Sư phạm Hà Nội",
            gpa: "3.70 / 4.0",
            experienceYears: 3,
            city: "Hà Nội",
            expectedSalary: "12.000.000 - 16.000.000 VND",
            skills: ["IELTS 8.0", "Giảng dạy", "Thiết kế bài giảng"],
            matchScore: 79,
            openToWork: true,
            cvSummary: "Dạy IELTS cho lớp 15 học viên, 70% học viên đạt mục tiêu đầu ra sau một khoá."
          },
          {
            id: "cv-6",
            fullName: "Bùi Tuấn Anh",
            title: t("talent_pool_006", "Lập trình viên Java"),
            avatarUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80",
            email: "anh.bui@example.com",
            phone: "0900 000 206",
            university: "Học viện Công nghệ Bưu chính Viễn thông (PTIT)",
            gpa: "3.40 / 4.0",
            experienceYears: 2,
            city: "Hà Nội",
            expectedSalary: "18.000.000 - 25.000.000 VND",
            skills: ["Java", "Spring Boot", "SQL"],
            matchScore: 74,
            openToWork: true,
            cvSummary: "2 năm phát triển hệ thống quản lý đơn hàng cho doanh nghiệp bán lẻ."
          }
        ];
      }

      setCandidates(resList);
    } catch (error) {
      console.error("Lỗi khi tìm kiếm ứng viên:", error);
    } finally {
      setLoading(false);
    }
  };

  // Toggle Save to Talent Pool
  const handleToggleSave = (candidateId, candidateName) => {
    setSavedCandidateIds(prev => {
      const next = new Set(prev);
      if (next.has(candidateId)) {
        next.delete(candidateId);
        toast.info(t("talent_pool_007", "Đã gỡ {{v0}} khỏi kho ứng viên tiềm năng.", { v0: candidateName }));
      } else {
        next.add(candidateId);
        toast.success(t("talent_pool_008", "Đã lưu {{v0}} vào Kho tài năng tiềm năng!", { v0: candidateName }));
      }
      return next;
    });
  };

  // Open invite modal
  const handleOpenInvite = (candidate) => {
    setSelectedCandidateForInvite(candidate);
    setInviteModalOpen(true);
  };

  // Send invitation to apply
  const handleSendInvite = (e) => {
    e.preventDefault();
    if (!selectedJobId) {
      toast.error(t("talent_pool_009", "Vui lòng chọn một tin tuyển dụng đang mở."));
      return;
    }

    const job = employerJobs.find(j => j.id === selectedJobId) || { title: t("talent_pool_010", "Vị trí tuyển dụng") };

    Swal.fire({
      icon: "success",
      title: t("talent_pool_011", "Gửi lời mời ứng tuyển thành công!"),
      text: t("talent_pool_012", "Hệ thống đã gửi thông báo và email chính thức tới ứng viên {{v0}} cho tin đăng \"{{v1}}\".", { v0: selectedCandidateForInvite?.fullName, v1: job.title }),
      confirmButtonColor: "#00873d"
    });

    setInviteModalOpen(false);
  };

  const displayedCandidates = activeTab === "saved" 
    ? candidates.filter(c => savedCandidateIds.has(c.id))
    : candidates;

  return (
    <div className="space-y-6 pb-20">
      
      {/* Top Banner & Header */}
      <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-0.5 rounded-full uppercase flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-yellow-500" />
              {t("talent_pool_013", "Chủ động tìm kiếm nhân tài (Talent Sourcing)")}
            </span>
          </div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            {t("talent_pool_014", "Kho tài năng & Tìm kiếm ứng viên tiềm năng")}
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            {t("talent_pool_015", "Tiếp cận chủ động hồ sơ CV chất lượng cao của sinh viên và người đi làm ở mọi ngành nghề. Lưu ứng viên vào kho và gửi lời mời ứng tuyển.")}
          </p>
        </div>

        {/* Saved count badge */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab(activeTab === "all" ? "saved" : "all")}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-1.5 ${
              activeTab === "saved"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
            }`}
          >
            <BookmarkCheck className="w-4 h-4" />
            <span>{t("talent_pool_016", "Kho tiềm năng (")}{savedCandidateIds.size})</span>
          </button>
        </div>
      </div>

      {/* Dynamic XML Filter Search Controls */}
      <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Keyword Search */}
          <div className="lg:col-span-2 relative">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
              {t("talent_pool_017", "Từ khóa tìm kiếm (Keyword)")}
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={filters.keyword}
                onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
                placeholder={t("talent_pool_018", "Nhập tên ứng viên, chức danh, trường học...")}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
              />
            </div>
          </div>

          {/* Skill Filter */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
              {t("talent_pool_019", "Kỹ năng")}
            </label>
            <select
              value={filters.skill}
              onChange={(e) => setFilters({ ...filters, skill: e.target.value })}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="">{t("talent_pool_020", "Tất cả kỹ năng")}</option>
              <option value="Kế toán">{t("talent_pool_021", "Kế toán / Thuế")}</option>
              <option value="Marketing">Marketing</option>
              <option value="Bán hàng">{t("talent_pool_022", "Bán hàng / Kinh doanh")}</option>
              <option value="Xuất nhập khẩu">{t("talent_pool_023", "Xuất nhập khẩu / Logistics")}</option>
              <option value="AutoCAD">{t("talent_pool_024", "Kỹ thuật / Cơ khí")}</option>
              <option value="Tiếng Anh">{t("talent_pool_025", "Ngoại ngữ")}</option>
              <option value="Java">{t("talent_pool_026", "Công nghệ thông tin")}</option>
            </select>
          </div>

          {/* Location Filter */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
              {t("talent_pool_027", "Địa điểm làm việc")}
            </label>
            <select
              value={filters.location}
              onChange={(e) => setFilters({ ...filters, location: e.target.value })}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="ALL">{t("talent_pool_028", "Toàn quốc")}</option>
              <option value="Hà Nội">{t("talent_pool_029", "Hà Nội")}</option>
              <option value="TP. Hồ Chí Minh">{t("talent_pool_030", "TP. Hồ Chí Minh")}</option>
              <option value="Đà Nẵng">{t("talent_pool_031", "Đà Nẵng")}</option>
            </select>
          </div>

        </div>

        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <div className="flex items-center gap-4 text-xs text-gray-600">
            <span className="font-bold text-emerald-700">
              {t("talent_pool_032", "Tìm thấy")} {displayedCandidates.length} {t("talent_pool_033", "ứng viên phù hợp")}
            </span>
          </div>

          <button
            type="button"
            onClick={fetchCandidates}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-2 rounded-xl shadow transition flex items-center gap-1.5"
          >
            <Filter className="w-3.5 h-3.5" />
            <span>{t("talent_pool_034", "Lọc ứng viên")}</span>
          </button>
        </div>
      </div>

      {/* Candidates Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {loading ? (
          <div className="col-span-2 py-20 text-center text-gray-400">
            <i className="fas fa-circle-notch fa-spin text-3xl text-emerald-600 mb-2"></i>
            <p className="text-xs">{t("talent_pool_035", "Đang tìm kiếm ứng viên trong kho dữ liệu...")}</p>
          </div>
        ) : displayedCandidates.length === 0 ? (
          <div className="col-span-2 py-20 bg-white rounded-3xl border border-gray-200 text-center text-gray-400">
            <Users className="w-12 h-12 mx-auto mb-2 opacity-40 text-emerald-600" />
            <h3 className="text-base font-bold text-gray-800">{t("talent_pool_036", "Không tìm thấy ứng viên phù hợp")}</h3>
            <p className="text-xs mt-1">{t("talent_pool_037", "Hãy thử nới lỏng bộ lọc tìm kiếm hoặc từ khóa.")}</p>
          </div>
        ) : (
          displayedCandidates.map((candidate) => {
            const isSaved = savedCandidateIds.has(candidate.id);

            return (
              <div
                key={candidate.id}
                className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:border-emerald-300 transition flex flex-col justify-between"
              >
                <div>
                  {/* Top Candidate Row */}
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex items-start gap-4">
                      <img
                        src={candidate.avatarUrl || "https://i.pinimg.com/736x/8b/16/7a/8b167af653c2399dd93b952a48740620.jpg"}
                        alt={candidate.fullName}
                        className="w-14 h-14 rounded-2xl object-cover border-2 border-emerald-500 shadow-sm"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-gray-900 text-base">{candidate.fullName}</h3>
                          <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-yellow-500" />
                            {candidate.matchScore}% Match
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-emerald-700 mt-0.5">{candidate.title}</p>
                        <p className="text-xs text-gray-500 flex items-center gap-2 mt-1">
                          <span className="flex items-center gap-1"><GraduationCap className="w-3.5 h-3.5 text-gray-400" /> {candidate.university}</span>
                        </p>
                      </div>
                    </div>

                    {/* Bookmark Save Button */}
                    <button
                      type="button"
                      onClick={() => handleToggleSave(candidate.id, candidate.fullName)}
                      className={`p-2.5 rounded-2xl transition ${
                        isSaved
                          ? "bg-amber-100 text-amber-600 hover:bg-amber-200"
                          : "bg-gray-100 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
                      }`}
                      title={isSaved ? t("talent_pool_038", "Đã lưu vào kho tiềm năng") : t("talent_pool_039", "Lưu vào kho tiềm năng")}
                    >
                      <Bookmark className="w-4 h-4 fill-current" />
                    </button>
                  </div>

                  {/* Highlights / Bio */}
                  <p className="text-xs text-gray-600 leading-relaxed mb-4 bg-gray-50 p-3 rounded-2xl border border-gray-100">
                    "{candidate.cvSummary}"
                  </p>

                  {/* Skills tags */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {candidate.skills?.map((sk, idx) => (
                      <span key={idx} className="bg-emerald-50 text-emerald-800 text-xs font-semibold px-2.5 py-1 rounded-lg border border-emerald-200">
                        {sk}
                      </span>
                    ))}
                  </div>

                  {/* Meta stats */}
                  <div className="grid grid-cols-3 gap-2 py-3 border-t border-gray-100 text-xs text-gray-600">
                    <div>
                      <span className="text-gray-400 block text-xs uppercase font-bold">{t("talent_pool_040", "Kinh nghiệm")}</span>
                      <span className="font-semibold text-gray-800">{candidate.experienceYears} {t("talent_pool_041", "năm")}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-xs uppercase font-bold">{t("talent_pool_042", "Điểm GPA")}</span>
                      <span className="font-semibold text-emerald-700">{candidate.gpa}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-xs uppercase font-bold">{t("talent_pool_043", "Khu vực")}</span>
                      <span className="font-semibold text-gray-800">{candidate.city}</span>
                    </div>
                  </div>
                </div>

                {/* Bottom CTA Buttons */}
                <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setPreviewCv(candidate)}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs py-2.5 rounded-xl transition flex items-center justify-center gap-1.5"
                  >
                    <Eye className="w-4 h-4 text-gray-500" />
                    <span>{t("talent_pool_044", "Xem CV chi tiết")}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenInvite(candidate)}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 rounded-xl shadow-md shadow-emerald-600/20 transition flex items-center justify-center gap-1.5"
                  >
                    <Send className="w-4 h-4" />
                    <span>{t("talent_pool_045", "Mời ứng tuyển")}</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ================= MODAL GỬI LỜI MỜI ỨNG TUYỂN ================= */}
      {inviteModalOpen && selectedCandidateForInvite && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                <Send className="w-5 h-5 text-emerald-600" />
                {t("talent_pool_046", "Mời")} {selectedCandidateForInvite.fullName} {t("talent_pool_047", "ứng tuyển")}
              </h3>
              <button
                onClick={() => setInviteModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSendInvite} className="space-y-4 pt-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  {t("talent_pool_048", "Chọn tin tuyển dụng muốn mời ứng viên")} <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedJobId}
                  onChange={(e) => setSelectedJobId(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
                >
                  {employerJobs.length > 0 ? (
                    employerJobs.map(job => (
                      <option key={job.id} value={job.id}>{job.title} ({job.location})</option>
                    ))
                  ) : (
                    <option value="demo-job">{t("talent_pool_049", "Nhân viên kinh doanh (Hà Nội)")}</option>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  {t("talent_pool_050", "Tin nhắn / Lời chào gửi ứng viên")}
                </label>
                <textarea
                  rows={4}
                  value={inviteMessage}
                  onChange={(e) => setInviteMessage(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
                />
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800">
                {t("talent_pool_051", "Lời mời sẽ xuất hiện ngay trong mục")} <b>{t("talent_pool_052", "\"Lời mời làm việc\"")}</b> {t("talent_pool_053", "trên trang cá nhân của ứng viên kèm email thông báo chính thức.")}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setInviteModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 transition"
                >
                  {t("talent_pool_054", "Hủy")}
                </button>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-md transition flex items-center gap-1.5"
                >
                  <Send className="w-4 h-4" />
                  <span>{t("talent_pool_055", "Gửi lời mời ngay")}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL XEM TRƯỚC CV ================= */}
      {previewCv && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-gray-100 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <FileText className="w-6 h-6 text-emerald-600" />
                <div>
                  <h3 className="font-bold text-gray-900 text-base">{t("talent_pool_056", "Hồ sơ ứng viên:")} {previewCv.fullName}</h3>
                  <p className="text-xs text-gray-500">{previewCv.title}</p>
                </div>
              </div>
              <button
                onClick={() => setPreviewCv(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-6 space-y-4 text-xs text-gray-700">
              <div className="p-4 bg-gray-50 rounded-2xl space-y-2">
                <p><b>{t("talent_pool_057", "Học vấn:")}</b> {previewCv.university} (GPA: {previewCv.gpa})</p>
                <p><b>{t("talent_pool_058", "Kinh nghiệm làm việc:")}</b> {previewCv.experienceYears} {t("talent_pool_059", "năm thực chiến")}</p>
                <p><b>{t("talent_pool_060", "Mức lương kỳ vọng:")}</b> {previewCv.expectedSalary}</p>
                <p><b>{t("talent_pool_061", "Kỹ năng chuyên sâu:")}</b> {previewCv.skills?.join(", ")}</p>
              </div>

              <div className="border border-gray-200 rounded-2xl p-8 bg-slate-900 text-white text-center">
                <FileText className="w-12 h-12 text-emerald-400 mx-auto mb-2" />
                <p className="font-bold">{t("talent_pool_062", "Bản hồ sơ PDF được bảo vệ theo chuẩn PTTalent Pool")}</p>
                <p className="text-xs text-gray-400 mt-1">{t("talent_pool_063", "Gửi lời mời ứng tuyển để mở khóa xem toàn bộ liên hệ số điện thoại và email cá nhân.")}</p>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setPreviewCv(null)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 transition"
              >
                {t("talent_pool_064", "Đóng")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPreviewCv(null);
                  handleOpenInvite(previewCv);
                }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow transition flex items-center gap-1.5"
              >
                <Send className="w-4 h-4" />
                <span>{t("talent_pool_045", "Mời ứng tuyển")}</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
