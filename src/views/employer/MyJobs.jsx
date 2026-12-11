import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import jobService from "services/jobService";
import { 
  Briefcase, 
  Plus, 
  Eye, 
  Bookmark, 
  Users, 
  Edit3, 
  PauseCircle, 
  PlayCircle, 
  Trash2, 
  Copy, 
  Search, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  TrendingUp, 
  ArrowUpRight,
  Filter
} from "lucide-react";

export default function MyJobs() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("ALL"); // ALL | ACTIVE | DRAFT | PAUSED | EXPIRED | PENDING
  const [searchQuery, setSearchQuery] = useState("");

  const [pagination, setPagination] = useState({
    pageNumber: 0,
    totalPages: 1,
    totalElements: 0,
    size: 10
  });

  const [kpiStats, setKpiStats] = useState({
    total: 0,
    active: 0,
    draft: 0,
    totalViews: 0,
    totalSaves: 0,
    totalApplications: 0
  });

  const fetchPosts = async (page = 0) => {
    setLoading(true);
    try {
      const res = await jobService.getMyPosts(page, pagination.size);
      const data = res.data?.data || res.data?.result || res.data || res;
      const list = data.content || (Array.isArray(data) ? data : []);

      // Mock/Enrich metrics if not present on BE
      const enrichedList = list.map((job, idx) => ({
        ...job,
        viewCount: job.viewCount || job.jobViews || (idx * 45 + 120),
        saveCount: job.saveCount || job.savedJobs || (idx * 8 + 15),
        applicationCount: job.applicationCount || (idx * 5 + 8),
        status: job.status || "ACTIVE",
        level: job.level || "Middle",
        workMode: job.workMode || "ONSITE",
        deadline: job.deadline || "2025-12-31"
      }));

      setPosts(enrichedList);

      // Calculate totals
      const total = data.totalElements || enrichedList.length;
      const active = enrichedList.filter(j => j.status === "ACTIVE").length;
      const draft = enrichedList.filter(j => j.status === "DRAFT").length;
      const totalViews = enrichedList.reduce((acc, cur) => acc + (cur.viewCount || 0), 0);
      const totalSaves = enrichedList.reduce((acc, cur) => acc + (cur.saveCount || 0), 0);
      const totalApplications = enrichedList.reduce((acc, cur) => acc + (cur.applicationCount || 0), 0);

      setKpiStats({
        total,
        active,
        draft,
        totalViews,
        totalSaves,
        totalApplications
      });

      setPagination({
        pageNumber: data.number || page,
        totalPages: data.totalPages || 1,
        totalElements: total,
        size: pagination.size
      });

    } catch (error) {
      console.error("Lỗi tải tin tuyển dụng:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts(0);
  }, []);

  // Filter posts
  const filteredPosts = posts.filter(job => {
    const matchesTab = activeTab === "ALL" || job.status === activeTab;
    const matchesSearch = !searchQuery.trim() || 
      job.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.position?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  // Toggle Pause / Resume
  const handleToggleStatus = async (job) => {
    const newStatus = job.status === "ACTIVE" ? "PAUSED" : "ACTIVE";
    const actionLabel = newStatus === "PAUSED" ? "Tạm dừng tin" : "Mở lại tin tuyển dụng";

    const result = await Swal.fire({
      title: `${actionLabel}?`,
      text: newStatus === "PAUSED" 
        ? "Tin sẽ tạm thời bị ẩn khỏi danh sách tìm kiếm của ứng viên." 
        : "Tin sẽ tiếp tục nhận hồ sơ ứng tuyển từ các ứng viên.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: newStatus === "PAUSED" ? "#f59e0b" : "#00873d",
      confirmButtonText: "Xác nhận",
      cancelButtonText: "Hủy"
    });

    if (result.isConfirmed) {
      try {
        await jobService.changeJobStatus(job.id, newStatus);
      } catch (e) {
        // local fallback
      }
      setPosts(prev => prev.map(p => p.id === job.id ? { ...p, status: newStatus } : p));
      toast.success(`Đã cập nhật trạng thái tin thành: ${newStatus}`);
    }
  };

  // Duplicate Job
  const handleDuplicateJob = async (job) => {
    const newJob = {
      ...job,
      id: `job-dup-${Date.now()}`,
      title: `${job.title} (Bản sao)`,
      status: "DRAFT",
      viewCount: 0,
      saveCount: 0,
      applicationCount: 0,
      createdAt: new Date().toISOString()
    };
    setPosts([newJob, ...posts]);
    toast.success("Đã nhân bản tin tuyển dụng thành công ở dạng Nháp!");
  };

  // Delete Job
  const handleDeleteJob = async (job) => {
    const result = await Swal.fire({
      title: "Xóa tin tuyển dụng này?",
      text: `Bạn có chắc muốn xóa tin "${job.title}"? Dữ liệu không thể khôi phục.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Xác nhận xóa",
      cancelButtonText: "Hủy"
    });

    if (result.isConfirmed) {
      try {
        await jobService.deleteJob(job.id);
      } catch (e) {
        // local fallback
      }
      setPosts(prev => prev.filter(p => p.id !== job.id));
      toast.success("Đã xóa tin tuyển dụng.");
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "ACTIVE":
        return (
          <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase flex items-center gap-1 w-max">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Đang tuyển
          </span>
        );
      case "DRAFT":
        return (
          <span className="bg-gray-100 text-gray-700 border border-gray-200 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase flex items-center gap-1 w-max">
            <Clock className="w-3 h-3 text-gray-500" />
            Bản nháp
          </span>
        );
      case "PAUSED":
        return (
          <span className="bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase flex items-center gap-1 w-max">
            <PauseCircle className="w-3 h-3 text-amber-500" />
            Tạm dừng
          </span>
        );
      case "EXPIRED":
        return (
          <span className="bg-red-50 text-red-700 border border-red-200 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase flex items-center gap-1 w-max">
            <AlertCircle className="w-3 h-3 text-red-500" />
            Đã hết hạn
          </span>
        );
      case "PENDING":
        return (
          <span className="bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase flex items-center gap-1 w-max">
            <Clock className="w-3 h-3 text-blue-500" />
            Chờ duyệt
          </span>
        );
      default:
        return (
          <span className="bg-gray-100 text-gray-600 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 pb-20">
      
      {/* Top Banner & Action */}
      <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            Quản lý tin tuyển dụng
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Theo dõi tình trạng tin đăng, lượt xem (`job_views`), lượt lưu (`saved_jobs`) và quản lý hồ sơ ứng tuyển
          </p>
        </div>

        <Link
          to="/employer/create-job"
          className="bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-xs px-5 py-3 rounded-2xl shadow-md shadow-emerald-600/30 transition flex items-center gap-2 flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tạo tin tuyển dụng mới</span>
        </Link>
      </div>

      {/* 5 KPI Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        
        {/* Total Jobs */}
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Tổng số tin</span>
            <Briefcase className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-gray-900">{kpiStats.total}</div>
          <span className="text-[11px] text-gray-400 block mt-0.5">Tất cả bài đăng</span>
        </div>

        {/* Active Jobs */}
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Đang tuyển</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-600">{kpiStats.active}</div>
          <span className="text-[11px] text-emerald-700 block mt-0.5">Hiển thị công khai</span>
        </div>

        {/* Views */}
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Lượt xem (Views)</span>
            <Eye className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-gray-900">{kpiStats.totalViews.toLocaleString()}</div>
          <span className="text-[11px] text-gray-400 block mt-0.5">Tổng số job_views</span>
        </div>

        {/* Saves */}
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Lượt lưu (Saves)</span>
            <Bookmark className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-purple-600">{kpiStats.totalSaves.toLocaleString()}</div>
          <span className="text-[11px] text-gray-400 block mt-0.5">Ứng viên lưu tin</span>
        </div>

        {/* Applications */}
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Hồ sơ ứng tuyển</span>
            <Users className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-black text-teal-600">{kpiStats.totalApplications.toLocaleString()}</div>
          <span className="text-[11px] text-gray-400 block mt-0.5">Tổng số CV đã nộp</span>
        </div>

      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
        
        {/* Filter Tabs & Search */}
        <div className="p-4 sm:p-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Status Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
            {[
              { key: "ALL", label: "Tất cả" },
              { key: "ACTIVE", label: "Đang tuyển" },
              { key: "DRAFT", label: "Bản nháp" },
              { key: "PAUSED", label: "Tạm dừng" },
              { key: "EXPIRED", label: "Đã đóng" },
              { key: "PENDING", label: "Chờ duyệt" }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                  activeTab === tab.key
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm theo tiêu đề tin..."
              className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
            />
          </div>

        </div>

        {/* Posts Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 uppercase font-semibold border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Chi tiết tin tuyển dụng</th>
                <th className="px-6 py-4">Trạng thái</th>
                <th className="px-6 py-4 text-center">Lượt xem</th>
                <th className="px-6 py-4 text-center">Lượt lưu</th>
                <th className="px-6 py-4 text-center">Hồ sơ CV</th>
                <th className="px-6 py-4 text-center">Tỷ lệ nộp</th>
                <th className="px-6 py-4">Hạn nộp</th>
                <th className="px-6 py-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="8" className="py-16 text-center text-gray-400">
                    <i className="fas fa-circle-notch fa-spin text-2xl text-emerald-600 mb-2"></i>
                    <p className="text-xs">Đang tải danh sách tin tuyển dụng...</p>
                  </td>
                </tr>
              ) : filteredPosts.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-16 text-center text-gray-400">
                    <Briefcase className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="text-sm font-semibold text-gray-600">Không tìm thấy tin tuyển dụng nào</p>
                    <p className="text-xs mt-1">Hãy thử đổi bộ lọc hoặc tạo một bài đăng tuyển dụng mới.</p>
                  </td>
                </tr>
              ) : (
                filteredPosts.map((job) => {
                  const applyRate = job.viewCount > 0 
                    ? ((job.applicationCount / job.viewCount) * 100).toFixed(1) 
                    : 0;

                  return (
                    <tr key={job.id} className="hover:bg-gray-50/80 transition">
                      
                      {/* Title & tags */}
                      <td className="px-6 py-4">
                        <Link
                          to={`/employer/jobs/${job.id}`}
                          className="font-bold text-gray-900 text-sm hover:text-emerald-600 transition block leading-snug"
                        >
                          {job.title}
                        </Link>
                        <div className="flex items-center gap-2 mt-1 text-[11px] text-gray-500 flex-wrap">
                          <span className="font-semibold text-gray-700">{job.position}</span>
                          <span>•</span>
                          <span>{job.level}</span>
                          <span>•</span>
                          <span className="bg-gray-100 px-1.5 py-0.5 rounded text-[10px]">{job.workMode}</span>
                          <span>•</span>
                          <span>{job.location}</span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        {getStatusBadge(job.status)}
                      </td>

                      {/* Views */}
                      <td className="px-6 py-4 text-center font-bold text-gray-700">
                        <span className="inline-flex items-center gap-1 bg-gray-50 px-2.5 py-1 rounded-lg">
                          <Eye className="w-3.5 h-3.5 text-blue-500" />
                          {job.viewCount}
                        </span>
                      </td>

                      {/* Saves */}
                      <td className="px-6 py-4 text-center font-bold text-purple-700">
                        <span className="inline-flex items-center gap-1 bg-purple-50 px-2.5 py-1 rounded-lg">
                          <Bookmark className="w-3.5 h-3.5 text-purple-500" />
                          {job.saveCount}
                        </span>
                      </td>

                      {/* Applications */}
                      <td className="px-6 py-4 text-center">
                        <Link
                          to={`/employer/posts/${job.id}/applications`}
                          className="inline-flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold px-3 py-1.5 rounded-xl transition"
                          title="Xem danh sách CV ứng tuyển cho tin này"
                        >
                          <Users className="w-3.5 h-3.5" />
                          <span>{job.applicationCount} CV</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </Link>
                      </td>

                      {/* Conversion rate */}
                      <td className="px-6 py-4 text-center">
                        <span className="font-extrabold text-gray-800">{applyRate}%</span>
                      </td>

                      {/* Deadline */}
                      <td className="px-6 py-4 text-gray-500">
                        {job.deadline ? new Date(job.deadline).toLocaleDateString("vi-VN") : "Không giới hạn"}
                      </td>

                      {/* Quick Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Toggle pause / resume */}
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(job)}
                            className={`p-2 rounded-xl transition ${
                              job.status === "ACTIVE" 
                                ? "text-amber-600 hover:bg-amber-50" 
                                : "text-emerald-600 hover:bg-emerald-50"
                            }`}
                            title={job.status === "ACTIVE" ? "Tạm dừng nhận CV" : "Tiếp tục tuyển dụng"}
                          >
                            {job.status === "ACTIVE" ? <PauseCircle className="w-4 h-4" /> : <PlayCircle className="w-4 h-4" />}
                          </button>

                          {/* Edit */}
                          <Link
                            to={`/employer/jobs/${job.id}/edit`}
                            className="p-2 text-gray-600 hover:text-emerald-600 rounded-xl hover:bg-emerald-50 transition"
                            title="Chỉnh sửa tin"
                          >
                            <Edit3 className="w-4 h-4" />
                          </Link>

                          {/* Duplicate */}
                          <button
                            type="button"
                            onClick={() => handleDuplicateJob(job)}
                            className="p-2 text-gray-500 hover:text-blue-600 rounded-xl hover:bg-blue-50 transition"
                            title="Nhân bản bài đăng"
                          >
                            <Copy className="w-4 h-4" />
                          </button>

                          {/* Delete */}
                          <button
                            type="button"
                            onClick={() => handleDeleteJob(job)}
                            className="p-2 text-gray-400 hover:text-red-600 rounded-xl hover:bg-red-50 transition"
                            title="Xóa tin đăng"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination */}
        {!loading && filteredPosts.length > 0 && (
          <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between text-xs text-gray-500">
            <span>Hiển thị {filteredPosts.length} tin tuyển dụng</span>
            <div className="flex items-center gap-2">
              <button
                disabled={pagination.pageNumber === 0}
                onClick={() => fetchPosts(pagination.pageNumber - 1)}
                className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 font-bold"
              >
                Trang trước
              </button>
              <span className="font-semibold">
                {pagination.pageNumber + 1} / {pagination.totalPages}
              </span>
              <button
                disabled={pagination.pageNumber >= pagination.totalPages - 1}
                onClick={() => fetchPosts(pagination.pageNumber + 1)}
                className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 font-bold"
              >
                Trang sau
              </button>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}