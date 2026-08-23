import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import jobService from "services/jobService";
import applyingService from "services/applyingService";

export default function EmployerDashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    closed: 0,
    newCandidates: 0,
    totalApplicants: 0
  });
  
  const [recentJobs, setRecentJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      const jobsRes = await jobService.getEmployerJobs(0, 5);
      const jobsList = jobsRes.content || [];
      setRecentJobs(jobsList);

      const total = jobsRes.totalElements || jobsList.length;
      const active = jobsList.filter(j => j.status === "ACTIVE").length;
      const closed = jobsList.filter(j => j.status === "CLOSED" || j.status === "EXPIRED").length;

      let totalApplicants = 0;
      let newCandidates = 0;

      await Promise.all(
        jobsList.map(async (job) => {
          try {
            const apps = await applyingService.getApplicationsByPost(job.id);
            const appList = apps.data || apps || [];
            totalApplicants += appList.length;
            newCandidates += appList.filter(a => a.status === "PENDING").length;
          } catch (e) {
            console.error(e);
          }
        })
      );

      setStats({
        total,
        active,
        closed,
        newCandidates,
        totalApplicants
      });

    } catch (error) {
      console.error("Lỗi lấy dữ liệu Dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Top Welcome & CTA */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">
            Bảng điều khiển Tuyển dụng
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Tổng quan hiệu quả tuyển dụng và quản lý hồ sơ ứng viên ứng tuyển
          </p>
        </div>

        <Link
          to="/employer/create-job"
          className="bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-xs px-5 py-3 rounded-xl shadow-md hover:shadow-emerald-600/30 transition-all flex items-center gap-2 flex-shrink-0"
        >
          <i className="fas fa-plus-circle"></i>
          <span>Đăng tin tuyển dụng mới</span>
        </Link>
      </div>

      {/* 4 KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Total Jobs */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500 uppercase">Tổng số tin đã đăng</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm">
              <i className="fas fa-briefcase"></i>
            </div>
          </div>
          <div className="text-2xl font-extrabold text-gray-900">{stats.total}</div>
          <span className="text-[11px] text-gray-400 mt-1 block">
            <strong className="text-emerald-600">{stats.active}</strong> tin đang hoạt động
          </span>
        </div>

        {/* Total Applicants */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500 uppercase">Tổng số hồ sơ nhận</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">
              <i className="fas fa-users"></i>
            </div>
          </div>
          <div className="text-2xl font-extrabold text-gray-900">{stats.totalApplicants}</div>
          <span className="text-[11px] text-gray-400 mt-1 block">Từ tất cả các bài đăng</span>
        </div>

        {/* Pending Review */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500 uppercase">CV chờ xét duyệt</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-sm">
              <i className="fas fa-user-clock"></i>
            </div>
          </div>
          <div className="text-2xl font-extrabold text-amber-600">{stats.newCandidates}</div>
          <span className="text-[11px] text-amber-700 font-semibold mt-1 block">Cần phản hồi sớm</span>
        </div>

        {/* Closed Jobs */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500 uppercase">Tin đã đóng / Hết hạn</span>
            <div className="w-9 h-9 rounded-xl bg-gray-100 text-gray-500 flex items-center justify-center text-sm">
              <i className="fas fa-archive"></i>
            </div>
          </div>
          <div className="text-2xl font-extrabold text-gray-900">{stats.closed}</div>
          <span className="text-[11px] text-gray-400 mt-1 block">Không nhận thêm CV</span>
        </div>

      </div>

      {/* Main Grid: Recent Job Posts Table + Tips/Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left: Recent Posts Table */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900">
              Tin tuyển dụng gần đây
            </h2>
            <Link to="/employer/my-jobs" className="text-xs font-semibold text-emerald-600 hover:text-emerald-700">
              Xem tất cả ({stats.total})
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-400 uppercase font-semibold border-b border-gray-100">
                <tr>
                  <th className="px-6 py-3.5">Tiêu đề tin</th>
                  <th className="px-6 py-3.5">Trạng thái</th>
                  <th className="px-6 py-3.5">Ngày đăng</th>
                  <th className="px-6 py-3.5 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan="4" className="py-12 text-center text-gray-400">
                      <i className="fas fa-circle-notch fa-spin text-2xl text-emerald-600 mb-2"></i>
                      <p className="text-xs">Đang tải dữ liệu...</p>
                    </td>
                  </tr>
                ) : recentJobs.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="py-12 text-center text-gray-400">
                      Chưa có tin tuyển dụng nào được tạo
                    </td>
                  </tr>
                ) : (
                  recentJobs.map((job) => (
                    <tr key={job.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="px-6 py-4 font-bold text-gray-900">
                        {job.title}
                        <span className="block text-[11px] text-gray-400 font-normal mt-0.5">{job.position || "Developer"}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase ${
                          job.status === "ACTIVE" 
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
                            : "bg-gray-100 text-gray-600"
                        }`}>
                          {job.status || "ACTIVE"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-500">
                        {new Date(job.createdAt).toLocaleDateString("vi-VN")}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          to={`/employer/posts/${job.id}/applications`}
                          className="text-xs font-bold text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-colors inline-flex items-center gap-1"
                        >
                          <span>Xem CV ứng tuyển</span>
                          <i className="fas fa-arrow-right text-[9px]"></i>
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Quick Tools & Tips */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-gray-900 pb-3 border-b border-gray-100">
              Công cụ quản lý
            </h3>
            
            <div className="space-y-2">
              <Link 
                to="/employer/my-jobs" 
                className="w-full bg-gray-50 hover:bg-emerald-50 hover:text-emerald-700 text-gray-700 font-semibold text-xs px-4 py-3 rounded-xl transition-colors flex items-center justify-between"
              >
                <span className="flex items-center gap-2">
                  <i className="fas fa-list-ul text-emerald-600"></i>
                  Quản lý danh sách tin đăng
                </span>
                <i className="fas fa-chevron-right text-[10px] text-gray-400"></i>
              </Link>

              <Link 
                to="/employer/profile" 
                className="w-full bg-gray-50 hover:bg-emerald-50 hover:text-emerald-700 text-gray-700 font-semibold text-xs px-4 py-3 rounded-xl transition-colors flex items-center justify-between"
              >
                <span className="flex items-center gap-2">
                  <i className="fas fa-building text-emerald-600"></i>
                  Hồ sơ doanh nghiệp & Thương hiệu
                </span>
                <i className="fas fa-chevron-right text-[10px] text-gray-400"></i>
              </Link>
            </div>
          </div>

          <div className="bg-gradient-to-br from-emerald-800 to-teal-900 text-white rounded-2xl p-6 shadow-md space-y-3">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-sm">
              <i className="fas fa-lightbulb text-amber-300"></i>
            </div>
            <h4 className="text-sm font-bold">Mẹo thu hút ứng viên IT chất lượng</h4>
            <ul className="text-xs text-emerald-100 space-y-2 list-disc list-inside leading-relaxed">
              <li>Mô tả rõ ràng tech stack (Java 17, React 19, Kubernetes...).</li>
              <li>Công khai dải lương minh bạch để tăng 40% lượt nộp đơn.</li>
              <li>Phản hồi trạng thái hồ sơ trong vòng 48h để tạo ấn tượng tốt.</li>
            </ul>
          </div>
        </div>

      </div>

    </div>
  );
}