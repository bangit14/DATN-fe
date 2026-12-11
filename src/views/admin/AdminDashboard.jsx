import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import apiClient from "services/apiClient";

export default function AdminDashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [counts, setCounts] = useState({
    users: 0,
    jobs: 0
  });

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const [authStatsRes, jobStatsRes] = await Promise.allSettled([
        apiClient.get('/auth/v1/admin/dashboard-stats'),
        apiClient.get('/jobs/admin/stats')
      ]);

      let usersCount = 0;
      if (authStatsRes.status === 'fulfilled' && authStatsRes.value?.data?.data) {
        usersCount = authStatsRes.value.data.data.totalUsers || 0;
      } else {
        // Fallback to user list count
        try {
          const uList = await apiClient.get('/auth/v1/admin/users?page=0&size=1');
          usersCount = uList.data?.data?.totalElements || (uList.data?.data?.items || []).length || 0;
        } catch (e) {}
      }

      let jobsCount = 0;
      if (jobStatsRes.status === 'fulfilled' && jobStatsRes.value?.data?.data) {
        jobsCount = jobStatsRes.value.data.data.totalJobs || 0;
      }

      setCounts({
        users: usersCount,
        jobs: jobsCount
      });

    } catch (error) {
      console.error("Lỗi lấy dữ liệu Admin Dashboard:", error);
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Top Welcome Card */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">
            {t("admin_welcome_title", "Bảng điều khiển Quản trị hệ thống")}
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            {t("admin_welcome_subtitle", "Tổng quan tài khoản người dùng và bài đăng tuyển dụng")}
          </p>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        
        {/* Total Users */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500 uppercase">{t("total_users", "Tổng người dùng")}</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm">
              <i className="fas fa-users"></i>
            </div>
          </div>
          <div className="text-2xl font-extrabold text-gray-900">{counts.users}</div>
          <span className="text-[11px] text-gray-400 mt-1 block">{t("users_kpi_subtitle", "Ứng viên & Nhà tuyển dụng")}</span>
        </div>

        {/* Total Job Posts */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500 uppercase">{t("total_jobs", "Tổng tin tuyển dụng")}</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">
              <i className="fas fa-briefcase"></i>
            </div>
          </div>
          <div className="text-2xl font-extrabold text-gray-900">{counts.jobs}</div>
          <span className="text-[11px] text-gray-400 mt-1 block">{t("jobs_kpi_subtitle", "Toàn hệ thống")}</span>
        </div>

        {/* User Management shortcut */}
        <div 
          onClick={() => navigate('/admin/users')}
          className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:border-emerald-500 cursor-pointer transition-all flex items-center justify-between group"
        >
          <div>
            <span className="text-xs font-semibold text-gray-500 uppercase block mb-1">{t("user_management_card", "Quản lý tài khoản")}</span>
            <span className="text-sm font-bold text-gray-900 group-hover:text-emerald-600">{t("view_users_list", "Xem danh sách User")}</span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-gray-100 group-hover:bg-emerald-600 group-hover:text-white text-gray-600 flex items-center justify-center text-sm transition-colors">
            <i className="fas fa-arrow-right"></i>
          </div>
        </div>

      </div>

    </div>
  );
}