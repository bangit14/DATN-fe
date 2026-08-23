import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import apiClient from "services/apiClient";

export default function AdminDashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [counts, setCounts] = useState({
    users: 0,
    jobs: 0,
    pendingJobs: 0
  });

  const [pendingList, setPendingList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);

      const [usersRes, jobsRes, pendingRes] = await Promise.allSettled([
        apiClient.get('/profile/v1/admin/users?page=0&size=1'), 
        apiClient.get('/internship-post/search?page=0&size=1'), 
        apiClient.get('/internship-post/admin/pending?page=0&size=5') 
      ]);

      const usersCount = usersRes.status === 'fulfilled' ? (usersRes.value.data?.data?.totalElements || 0) : 0;
      const jobsCount = jobsRes.status === 'fulfilled' ? (jobsRes.value.data?.data?.totalElements || 0) : 0;
      
      let pendingCount = 0;
      let pendingItems = [];
      if (pendingRes.status === 'fulfilled') {
        pendingCount = pendingRes.value.data?.data?.totalElements || 0;
        pendingItems = pendingRes.value.data?.data?.content || [];
      }

      setCounts({
        users: usersCount,
        jobs: jobsCount,
        pendingJobs: pendingCount
      });
      setPendingList(pendingItems);

    } catch (error) {
      console.error("Lỗi lấy dữ liệu Admin Dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Top Welcome Card */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">
            Bảng điều khiển Quản trị hệ thống
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Tổng quan tài khoản người dùng, bài đăng tuyển dụng và các hoạt động cần phê duyệt
          </p>
        </div>

        <Link
          to="/admin/job-approval"
          className="bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-xs px-5 py-3 rounded-xl shadow-md hover:shadow-emerald-600/30 transition-all flex items-center gap-2 flex-shrink-0"
        >
          <i className="fas fa-check-double"></i>
          <span>Kiểm duyệt tin tuyển dụng ({counts.pendingJobs})</span>
        </Link>
      </div>

      {/* 4 KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Total Users */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500 uppercase">Tổng người dùng</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm">
              <i className="fas fa-users"></i>
            </div>
          </div>
          <div className="text-2xl font-extrabold text-gray-900">{counts.users}</div>
          <span className="text-[11px] text-gray-400 mt-1 block">Sinh viên & Nhà tuyển dụng</span>
        </div>

        {/* Total Job Posts */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500 uppercase">Tổng tin tuyển dụng</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">
              <i className="fas fa-briefcase"></i>
            </div>
          </div>
          <div className="text-2xl font-extrabold text-gray-900">{counts.jobs}</div>
          <span className="text-[11px] text-gray-400 mt-1 block">Toàn hệ thống</span>
        </div>

        {/* Pending Approvals */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500 uppercase">Tin chờ kiểm duyệt</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-sm">
              <i className="fas fa-clock"></i>
            </div>
          </div>
          <div className="text-2xl font-extrabold text-amber-600">{counts.pendingJobs}</div>
          <span className="text-[11px] text-amber-700 font-semibold mt-1 block">Cần xét duyệt</span>
        </div>

        {/* User Management shortcut */}
        <div 
          onClick={() => navigate('/admin/users')}
          className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:border-emerald-500 cursor-pointer transition-all flex items-center justify-between group"
        >
          <div>
            <span className="text-xs font-semibold text-gray-500 uppercase block mb-1">Quản lý tài khoản</span>
            <span className="text-sm font-bold text-gray-900 group-hover:text-emerald-600">Xem danh sách User</span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-gray-100 group-hover:bg-emerald-600 group-hover:text-white text-gray-600 flex items-center justify-center text-sm transition-colors">
            <i className="fas fa-arrow-right"></i>
          </div>
        </div>

      </div>

      {/* Pending Posts Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-gray-900">
              Danh sách tin tuyển dụng chờ duyệt mới nhất
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">Kiểm tra thông tin trước khi phê duyệt hiển thị lên hệ thống</p>
          </div>
          <Link to="/admin/job-approval" className="text-xs font-semibold text-emerald-600 hover:text-emerald-700">
            Xem toàn bộ ({counts.pendingJobs})
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-400 uppercase font-semibold border-b border-gray-100">
              <tr>
                <th className="px-6 py-3.5">Tiêu đề tin tuyển dụng</th>
                <th className="px-6 py-3.5">Vị trí</th>
                <th className="px-6 py-3.5">Ngày gửi</th>
                <th className="px-6 py-3.5 text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="4" className="py-12 text-center text-gray-400">
                    <i className="fas fa-circle-notch fa-spin text-2xl text-emerald-600 mb-2"></i>
                    <p className="text-xs">Đang tải danh sách chờ duyệt...</p>
                  </td>
                </tr>
              ) : pendingList.length === 0 ? (
                <tr>
                  <td colSpan="4" className="py-12 text-center text-gray-400">
                    <i className="fas fa-check-circle text-2xl text-emerald-500 mb-2"></i>
                    <p className="text-xs">Hiện không có bài đăng nào cần kiểm duyệt</p>
                  </td>
                </tr>
              ) : (
                pendingList.map((job) => (
                  <tr key={job.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="px-6 py-4 font-bold text-gray-900">
                      {job.title}
                      <span className="block text-[11px] text-gray-400 font-normal mt-0.5">{job.location || "Hà Nội"}</span>
                    </td>
                    <td className="px-6 py-4 text-gray-600 font-medium">
                      {job.position || "N/A"}
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {new Date(job.createdAt).toLocaleDateString("vi-VN")}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        to={`/admin/job-approval`}
                        className="text-xs font-bold text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-colors inline-flex items-center gap-1"
                      >
                        <i className="fas fa-check text-[9px]"></i>
                        <span>Duyệt tin</span>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}