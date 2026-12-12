import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import apiClient from "services/apiClient";
import AdminChartCard from "components/Charts/AdminChartCard";

const INITIAL_STATS = {
  totalUsers: 0,
  totalCandidates: 0,
  totalEmployers: 0,
  activeUsers: 0,
  bannedUsers: 0,
  googleUsers: 0,
  defaultUsers: 0,
  monthlyRegistrations: [],
  totalJobs: 0,
  pendingJobs: 0,
  activeJobs: 0,
  hiddenJobs: 0,
  rejectedJobs: 0,
  totalApplications: 0,
  totalCompanies: 0,
  totalSkills: 0,
  workModeCounts: { ONSITE: 0, HYBRID: 0, REMOTE: 0 },
  monthlyJobs: [],
};

export default function AdminDashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [stats, setStats] = useState(INITIAL_STATS);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [authStatsRes, jobStatsRes] = await Promise.allSettled([
        apiClient.get("/auth/v1/admin/dashboard-stats"),
        apiClient.get("/jobs/admin/stats"),
      ]);

      const authData =
        authStatsRes.status === "fulfilled" ? authStatsRes.value?.data?.data || {} : {};
      const jobData =
        jobStatsRes.status === "fulfilled" ? jobStatsRes.value?.data?.data || {} : {};

      let fallbackUsers = authData.totalUsers || 0;
      if (authStatsRes.status !== "fulfilled") {
        try {
          const uList = await apiClient.get("/auth/v1/admin/users?page=0&size=1");
          fallbackUsers =
            uList.data?.data?.totalItems ??
            uList.data?.data?.totalElements ??
            (uList.data?.data?.items || []).length;
        } catch {
          // ignore
        }
      }

      setStats({
        totalUsers: authData.totalUsers ?? fallbackUsers ?? 0,
        totalCandidates: authData.totalCandidates || 0,
        totalEmployers: authData.totalEmployers || 0,
        activeUsers: authData.activeUsers || 0,
        bannedUsers: authData.bannedUsers || 0,
        googleUsers: authData.googleUsers || 0,
        defaultUsers: authData.defaultUsers || 0,
        monthlyRegistrations: Array.isArray(authData.monthlyRegistrations)
          ? authData.monthlyRegistrations
          : [],
        totalJobs: jobData.totalJobs || 0,
        pendingJobs: jobData.pendingJobs || 0,
        activeJobs: jobData.activeJobs || 0,
        hiddenJobs: jobData.hiddenJobs || 0,
        rejectedJobs: jobData.rejectedJobs || 0,
        totalApplications: jobData.totalApplications || 0,
        totalCompanies: jobData.totalCompanies || 0,
        totalSkills: jobData.totalSkills || 0,
        workModeCounts: jobData.workModeCounts || { ONSITE: 0, HYBRID: 0, REMOTE: 0 },
        monthlyJobs: Array.isArray(jobData.monthlyJobs) ? jobData.monthlyJobs : [],
      });
      setLastUpdated(new Date());
    } catch (error) {
      console.error("Lỗi lấy dữ liệu Admin Dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  // 1. 6-month Growth Chart (Users & Job Posts)
  const monthlyTrendData = useMemo(() => {
    const regList = stats.monthlyRegistrations || [];
    const jobList = stats.monthlyJobs || [];
    const months =
      regList.length > 0
        ? regList.map((r) => r.month)
        : jobList.map((j) => j.month);

    const regMap = new Map(regList.map((r) => [r.month, Number(r.total || 0)]));
    const jobMap = new Map(jobList.map((j) => [j.month, Number(j.count || 0)]));

    return {
      labels: months,
      datasets: [
        {
          label: t("admin_dashboard_001", "Người dùng mới"),
          data: months.map((m) => regMap.get(m) ?? 0),
          backgroundColor: "rgba(16, 185, 129, 0.85)",
          borderColor: "#059669",
          borderRadius: 6,
          barPercentage: 0.65,
        },
        {
          label: t("admin_dashboard_002", "Tin tuyển dụng mới"),
          data: months.map((m) => jobMap.get(m) ?? 0),
          backgroundColor: "rgba(59, 130, 246, 0.85)",
          borderColor: "#2563eb",
          borderRadius: 6,
          barPercentage: 0.65,
        },
      ],
    };
  }, [stats.monthlyRegistrations, stats.monthlyJobs]);

  const monthlyTrendOptions = useMemo(
    () => ({
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: "#64748b", font: { size: 11, weight: "600" } },
        },
        y: {
          beginAtZero: true,
          ticks: {
            precision: 0,
            color: "#64748b",
            font: { size: 11 },
          },
          grid: { color: "#f1f5f9" },
        },
      },
    }),
    []
  );

  // 2. Job Status Distribution Doughnut
  const jobStatusData = useMemo(
    () => ({
      labels: ["Đang hiển thị", "Chờ duyệt", "Đã ẩn", "Bị từ chối"],
      datasets: [
        {
          data: [
            stats.activeJobs,
            stats.pendingJobs,
            stats.hiddenJobs,
            stats.rejectedJobs,
          ],
          backgroundColor: ["#10b981", "#f59e0b", "#64748b", "#ef4444"],
          borderWidth: 2,
          borderColor: "#ffffff",
          hoverOffset: 6,
        },
      ],
    }),
    [stats.activeJobs, stats.pendingJobs, stats.hiddenJobs, stats.rejectedJobs]
  );

  const doughnutOptions = useMemo(
    () => ({
      cutout: "64%",
    }),
    []
  );

  // 3. User Breakdown Bar Chart
  const userBreakdownData = useMemo(() => {
    const otherUsers = Math.max(
      0,
      stats.totalUsers - stats.totalCandidates - stats.totalEmployers
    );
    return {
      labels: [
        "Ứng viên",
        "Nhà tuyển dụng",
        "Quản trị viên",
        "Đang hoạt động",
        "Bị khóa",
        "Google Auth",
      ],
      datasets: [
        {
          label: t("admin_dashboard_003", "Số lượng tài khoản"),
          data: [
            stats.totalCandidates,
            stats.totalEmployers,
            otherUsers,
            stats.activeUsers,
            stats.bannedUsers,
            stats.googleUsers,
          ],
          backgroundColor: [
            "#10b981",
            "#3b82f6",
            "#8b5cf6",
            "#14b8a6",
            "#ef4444",
            "#f97316",
          ],
          borderRadius: 6,
          barPercentage: 0.58,
        },
      ],
    };
  }, [stats]);

  const userBreakdownOptions = useMemo(
    () => ({
      plugins: { legend: { display: false } },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: "#64748b", font: { size: 11, weight: "600" } },
        },
        y: {
          beginAtZero: true,
          ticks: { precision: 0, color: "#64748b", font: { size: 11 } },
          grid: { color: "#f1f5f9" },
        },
      },
    }),
    []
  );

  // 4. Work Mode Distribution Doughnut
  const workModeData = useMemo(
    () => ({
      labels: ["Tại văn phòng (Onsite)", "Linh hoạt (Hybrid)", "Từ xa (Remote)"],
      datasets: [
        {
          data: [
            stats.workModeCounts?.ONSITE || 0,
            stats.workModeCounts?.HYBRID || 0,
            stats.workModeCounts?.REMOTE || 0,
          ],
          backgroundColor: ["#0ea5e9", "#10b981", "#8b5cf6"],
          borderWidth: 2,
          borderColor: "#ffffff",
          hoverOffset: 6,
        },
      ],
    }),
    [stats.workModeCounts]
  );

  const kpiCards = [
    {
      title: t("total_users", "Tổng người dùng"),
      value: stats.totalUsers,
      subtitle: t("admin_dashboard_004", "{{v0}} Ứng viên · {{v1}} NTD", { v0: stats.totalCandidates, v1: stats.totalEmployers }),
      icon: "fas fa-users",
      iconBg: "bg-blue-50 text-blue-600",
      badgeText: t("admin_active_count", "{{v}} hoạt động", { v: stats.activeUsers }),
      badgeClass: "bg-emerald-50 text-emerald-700",
      onClick: () => navigate("/admin/users"),
    },
    {
      title: t("total_jobs", "Tin tuyển dụng"),
      value: stats.totalJobs,
      subtitle: t("admin_dashboard_005", "{{v0}} đang mở · {{v1}} ẩn/từ chối", { v0: stats.activeJobs, v1: stats.hiddenJobs + stats.rejectedJobs }),
      icon: "fas fa-briefcase",
      iconBg: "bg-emerald-50 text-emerald-600",
      badgeText: stats.pendingJobs > 0 ? t("admin_dashboard_006", "{{v0}} chờ duyệt", { v0: stats.pendingJobs }) : t("admin_dashboard_007", "Ổn định"),
      badgeClass:
        stats.pendingJobs > 0
          ? "bg-amber-50 text-amber-700"
          : "bg-emerald-50 text-emerald-700",
      onClick: () => navigate("/admin/job-posts"),
    },
    {
      title: t("admin_dashboard_008", "Hồ sơ ứng tuyển"),
      value: stats.totalApplications,
      subtitle: t("admin_dashboard_009", "Tổng lượt ứng tuyển toàn hệ thống"),
      icon: "fas fa-file-signature",
      iconBg: "bg-indigo-50 text-indigo-600",
      badgeText: "Applications",
      badgeClass: "bg-indigo-50 text-indigo-700",
      onClick: () => navigate("/admin/job-posts"),
    },
    {
      title: t("admin_dashboard_010", "Doanh nghiệp"),
      value: stats.totalCompanies,
      subtitle: t("admin_dashboard_011", "Hồ sơ công ty đang hoạt động"),
      icon: "fas fa-building",
      iconBg: "bg-cyan-50 text-cyan-600",
      badgeText: "Companies",
      badgeClass: "bg-cyan-50 text-cyan-700",
      onClick: () => navigate("/admin/users"),
    },
    {
      title: t("admin_dashboard_012", "Kỹ năng chuyên môn"),
      value: stats.totalSkills,
      subtitle: t("admin_dashboard_013", "Bộ từ điển kỹ năng chuẩn AI Matching"),
      icon: "fas fa-code",
      iconBg: "bg-purple-50 text-purple-600",
      badgeText: "Skills",
      badgeClass: "bg-purple-50 text-purple-700",
      onClick: () => navigate("/admin/skills"),
    },
    {
      title: t("admin_dashboard_014", "Cần kiểm soát"),
      value: stats.bannedUsers + stats.hiddenJobs + stats.rejectedJobs,
      subtitle: t("admin_dashboard_015", "{{v0}} tài khoản khóa · {{v1}} tin ẩn/từ chối", { v0: stats.bannedUsers, v1: stats.hiddenJobs + stats.rejectedJobs }),
      icon: "fas fa-shield-alt",
      iconBg: "bg-rose-50 text-rose-600",
      badgeText: t("admin_monitoring", "Giám sát"),
      badgeClass: "bg-rose-50 text-rose-700",
      onClick: () => navigate("/admin/job-hidden"),
    },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Top Utility Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span className="font-semibold text-slate-700">{t("admin_dashboard_016", "Số liệu thời gian thực")}</span>
          {lastUpdated && (
            <span className="text-slate-400">
              • {lastUpdated.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={fetchAdminData}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-2xs transition hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-60"
        >
          <i className={`fas fa-sync-alt text-[11px] ${loading ? "fa-spin text-emerald-600" : ""}`} />
          <span>{t("admin_dashboard_017", "Làm mới")}</span>
        </button>
      </div>

      {/* 6 KPI Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpiCards.map((card) => (
          <div
            key={card.title}
            onClick={card.onClick}
            className="group cursor-pointer rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {card.title}
                </span>
                <div className="mt-1.5 text-2xl sm:text-3xl font-black text-slate-900">
                  {loading ? (
                    <span className="inline-block h-7 w-16 animate-pulse rounded-lg bg-slate-100" />
                  ) : (
                    card.value.toLocaleString("vi-VN")
                  )}
                </div>
              </div>
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-base transition-transform group-hover:scale-105 ${card.iconBg}`}
              >
                <i className={card.icon} />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <span className="truncate text-xs font-medium text-slate-500">
                {card.subtitle}
              </span>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${card.badgeClass}`}
              >
                {card.badgeText}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row 1: Growth Trend + Job Status Distribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <AdminChartCard
            title={t("admin_dashboard_018", "Xu hướng 6 tháng gần nhất")}
            icon="fas fa-chart-bar"
            type="bar"
            data={monthlyTrendData}
            options={monthlyTrendOptions}
            heightClass="h-72"
            headerRight={
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                {t("admin_dashboard_019", "6 tháng")}
              </span>
            }
          />
        </div>

        <div className="lg:col-span-5">
          <AdminChartCard
            title={t("admin_dashboard_020", "Trạng thái tin tuyển dụng")}
            icon="fas fa-chart-pie"
            type="doughnut"
            data={jobStatusData}
            options={doughnutOptions}
            heightClass="h-72"
            headerRight={
              <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                {stats.totalJobs} tin
              </span>
            }
          />
        </div>
      </div>

      {/* Charts Row 2: User Structure + Work Mode Distribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <AdminChartCard
            title={t("admin_dashboard_021", "Cơ cấu tài khoản")}
            icon="fas fa-user-check"
            type="bar"
            data={userBreakdownData}
            options={userBreakdownOptions}
            heightClass="h-64"
            headerRight={
              <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
                {stats.defaultUsers} {t("admin_dashboard_022", "mặc định ·")} {stats.googleUsers} Google
              </span>
            }
          />
        </div>

        <div className="lg:col-span-5">
          <AdminChartCard
            title={t("admin_dashboard_023", "Hình thức làm việc")}
            icon="fas fa-laptop-house"
            type="doughnut"
            data={workModeData}
            options={doughnutOptions}
            heightClass="h-64"
          />
        </div>
      </div>
    </div>
  );
}
