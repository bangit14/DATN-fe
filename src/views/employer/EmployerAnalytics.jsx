import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import jobService from "services/jobService";
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Eye, 
  Bookmark, 
  CheckCircle2, 
  Download, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownRight, 
  Filter, 
  Briefcase, 
  Award, 
  Sparkles,
  Layers,
  Clock
} from "lucide-react";

export default function EmployerAnalytics() {
  const { t } = useTranslation();
  const [timeRange, setTimeRange] = useState("30_DAYS"); // "7_DAYS" | "30_DAYS" | "THIS_QUARTER" | "THIS_YEAR"
  const [loading, setLoading] = useState(false);

  // Performance data per job post
  const [jobRankings, setJobRankings] = useState([
    {
      id: "j-1",
      title: "Senior Java Backend Developer (Spring Boot, K8s)",
      category: "Backend Development",
      postedDate: "10/05/2025",
      views: 3450,
      saves: 420,
      applies: 128,
      interviews: 24,
      hired: 3,
      applyRate: "3.7%",
      status: "ACTIVE"
    },
    {
      id: "j-2",
      title: "Frontend Engineer (React 19, TypeScript)",
      category: "Frontend Development",
      postedDate: "15/05/2025",
      views: 2980,
      saves: 380,
      applies: 145,
      interviews: 28,
      hired: 4,
      applyRate: "4.8%",
      status: "ACTIVE"
    },
    {
      id: "j-3",
      title: "AI / Machine Learning Engineer (PyTorch, LLMs)",
      category: "Data & AI",
      postedDate: "01/06/2025",
      views: 2150,
      saves: 310,
      applies: 86,
      interviews: 18,
      hired: 2,
      applyRate: "4.0%",
      status: "ACTIVE"
    },
    {
      id: "j-4",
      title: "DevOps & Cloud Engineer (AWS, Docker)",
      category: "Cloud / DevOps",
      postedDate: "20/04/2025",
      views: 1890,
      saves: 210,
      applies: 64,
      interviews: 12,
      hired: 2,
      applyRate: "3.4%",
      status: "EXPIRED"
    }
  ]);

  // Recruitment Campaigns History
  const [campaigns, setCampaigns] = useState([
    {
      name: t("employer_analytics_001", "Chiến dịch Tuyển sinh Thực tập sinh Hè 2025"),
      period: "Tháng 04/2025 - Tháng 06/2025",
      targetHires: 15,
      actualHires: 18,
      completionRate: "120%",
      topSkill: "Java, React, SQL",
      status: "SUCCESS"
    },
    {
      name: t("employer_analytics_002", "Chiến dịch Bổ sung Nhân sự Senior Kỹ thuật Q1/2025"),
      period: "Tháng 01/2025 - Tháng 03/2025",
      targetHires: 8,
      actualHires: 7,
      completionRate: "87.5%",
      topSkill: "System Architecture, Cloud",
      status: "COMPLETED"
    }
  ]);

  // Export CSV handler
  const handleExportReport = () => {
    const csvContent = "data:text/csv;charset=utf-8," + 
      "Vị trí tuyển dụng,Danh mục,Ngày đăng,Lượt xem (job_views),Lượt lưu (saved_jobs),Hồ sơ nộp,Phỏng vấn,Trúng tuyển,Tỷ lệ ứng tuyển\n" +
      jobRankings.map(j => `"${j.title}","${j.category}","${j.postedDate}",${j.views},${j.saves},${j.applies},${j.interviews},${j.hired},"${j.applyRate}"`).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Bao_cao_tuyen_dung_PTIT_${timeRange}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success(t("employer_analytics_003", "Đã xuất báo cáo tuyển dụng dạng CSV thành công!"));
  };

  return (
    <div className="space-y-6 pb-20">
      
      {/* Top Banner & Header */}
      <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-0.5 rounded-full uppercase flex items-center gap-1">
              <BarChart3 className="w-3.5 h-3.5 text-emerald-600" />
              Recruitment Analytics & Funnel Insights
            </span>
          </div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            {t("employer_analytics_004", "Báo cáo & Phân tích hiệu quả tuyển dụng")}
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            {t("employer_analytics_005", "Theo dõi lượt xem tin (`job_views`), tỷ lệ chuyển đổi qua các vòng và xếp hạng hiệu quả từng tin tuyển dụng")}
          </p>
        </div>

        {/* Time Selector & Export */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="bg-gray-100 p-1 rounded-2xl flex items-center gap-1 border border-gray-200 text-xs font-bold">
            <button
              onClick={() => setTimeRange("7_DAYS")}
              className={`px-3 py-1.5 rounded-xl transition ${timeRange === "7_DAYS" ? "bg-white text-emerald-700 shadow-sm" : "text-gray-600"}`}
            >
              {t("employer_analytics_006", "7 ngày")}
            </button>
            <button
              onClick={() => setTimeRange("30_DAYS")}
              className={`px-3 py-1.5 rounded-xl transition ${timeRange === "30_DAYS" ? "bg-white text-emerald-700 shadow-sm" : "text-gray-600"}`}
            >
              {t("employer_analytics_007", "30 ngày qua")}
            </button>
            <button
              onClick={() => setTimeRange("THIS_QUARTER")}
              className={`px-3 py-1.5 rounded-xl transition ${timeRange === "THIS_QUARTER" ? "bg-white text-emerald-700 shadow-sm" : "text-gray-600"}`}
            >
              {t("employer_analytics_008", "Quý này")}
            </button>
          </div>

          <button
            onClick={handleExportReport}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-2xl shadow-md shadow-emerald-600/30 transition flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>{t("employer_analytics_009", "Xuất báo cáo (CSV)")}</span>
          </button>
        </div>
      </div>

      {/* 5 KPI Top Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        
        {/* Total Views */}
        <div className="bg-white rounded-3xl border border-gray-200 p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">{t("employer_analytics_010", "Lượt xem tin")}</span>
            <Eye className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-gray-900">10,470</div>
          <div className="flex items-center gap-1 text-xs text-emerald-600 font-bold">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>{t("employer_analytics_011", "+18.4% so với kỳ trước")}</span>
          </div>
        </div>

        {/* Total Saves */}
        <div className="bg-white rounded-3xl border border-gray-200 p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">{t("employer_analytics_012", "Lượt lưu tin")}</span>
            <Bookmark className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-purple-600">1,320</div>
          <div className="flex items-center gap-1 text-xs text-emerald-600 font-bold">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>{t("employer_analytics_013", "+12.6% quan tâm")}</span>
          </div>
        </div>

        {/* Total Applications */}
        <div className="bg-white rounded-3xl border border-gray-200 p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">{t("employer_analytics_014", "Hồ sơ ứng tuyển")}</span>
            <Users className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-black text-teal-600">423</div>
          <div className="flex items-center gap-1 text-xs text-emerald-600 font-bold">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>{t("employer_analytics_015", "+24.1% CV nộp")}</span>
          </div>
        </div>

        {/* Average Conversion Rate */}
        <div className="bg-white rounded-3xl border border-gray-200 p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">{t("employer_analytics_016", "Tỷ lệ chuyển đổi")}</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-600">4.04%</div>
          <span className="text-xs text-gray-400 block font-medium">{t("employer_analytics_017", "Trung bình thị trường: 3.2%")}</span>
        </div>

        {/* Total Hired */}
        <div className="bg-white rounded-3xl border border-gray-200 p-5 shadow-sm space-y-1 col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">{t("employer_analytics_018", "Tuyển thành công")}</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600">{t("employer_analytics_019", "11 Kỹ sư")}</div>
          <span className="text-xs text-gray-400 block font-medium">{t("employer_analytics_020", "Time-to-hire: 14.5 ngày")}</span>
        </div>

      </div>

      {/* Visual Hiring Funnel Section */}
      <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div>
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Layers className="w-5 h-5 text-emerald-600" />
              {t("employer_analytics_021", "Phễu tuyển dụng trực quan (Hiring Conversion Funnel)")}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {t("employer_analytics_022", "Tỷ lệ chuyển đổi qua các nấc thang từ lượt xem tin đến trúng tuyển")}
            </p>
          </div>
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-xl">
            {t("employer_analytics_023", "Hiệu suất phễu: Rất tốt")}
          </span>
        </div>

        {/* Funnel Progress Bars */}
        <div className="space-y-4 max-w-4xl mx-auto pt-2">
          
          {/* Step 1: Views */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-gray-700">
              <span className="flex items-center gap-1.5"><Eye className="w-3.5 h-3.5 text-blue-500" /> {t("employer_analytics_024", "1. Lượt xem tin đăng (Job Views)")}</span>
              <span>{t("employer_analytics_025", "10,470 lượt (100%)")}</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden">
              <div className="bg-blue-500 h-4 rounded-full" style={{ width: "100%" }}></div>
            </div>
          </div>

          {/* Step 2: Saves */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-gray-700">
              <span className="flex items-center gap-1.5"><Bookmark className="w-3.5 h-3.5 text-purple-500" /> {t("employer_analytics_026", "2. Ứng viên lưu tin (Saved Jobs)")}</span>
              <span>{t("employer_analytics_027", "1,320 lượt (12.6%)")}</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden">
              <div className="bg-purple-500 h-4 rounded-full" style={{ width: "12.6%" }}></div>
            </div>
          </div>

          {/* Step 3: Applications */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-gray-700">
              <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-teal-500" /> {t("employer_analytics_028", "3. Nộp hồ sơ CV (Applications)")}</span>
              <span>{t("employer_analytics_029", "423 hồ sơ (4.04% view-to-apply)")}</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden">
              <div className="bg-teal-500 h-4 rounded-full" style={{ width: "40.4%" }}></div>
            </div>
          </div>

          {/* Step 4: Interviews */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-gray-700">
              <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-indigo-500" /> {t("employer_analytics_030", "4. Phỏng vấn (Interviews Scheduled)")}</span>
              <span>{t("employer_analytics_031", "82 ứng viên (19.4% of applies)")}</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden">
              <div className="bg-indigo-500 h-4 rounded-full" style={{ width: "25.2%" }}></div>
            </div>
          </div>

          {/* Step 5: Offers & Hired */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-gray-700">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> {t("employer_analytics_032", "5. Trúng tuyển & Nhận việc (Hired)")}</span>
              <span>{t("employer_analytics_033", "11 kỹ sư tuyển thành công (13.4% of interviews)")}</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden">
              <div className="bg-emerald-500 h-4 rounded-full" style={{ width: "13.4%" }}></div>
            </div>
          </div>

        </div>
      </div>

      {/* Table: Bảng xếp hạng hiệu quả từng tin đăng */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-gray-900">
              {t("employer_analytics_034", "Hiệu quả chi tiết từng tin tuyển dụng đã đăng")}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {t("employer_analytics_035", "So sánh lượng views, saves, applies và kết quả tuyển dụng thực tế")}
            </p>
          </div>
          <Link
            to="/employer/my-jobs"
            className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
          >
            <span>{t("employer_analytics_036", "Quản lý tin đăng")}</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 uppercase font-semibold border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">{t("employer_analytics_037", "Tiêu đề tin")}</th>
                <th className="px-6 py-4">{t("employer_analytics_038", "Danh mục")}</th>
                <th className="px-6 py-4 text-center">{t("employer_analytics_039", "Lượt xem")}</th>
                <th className="px-6 py-4 text-center">{t("employer_analytics_040", "Lượt lưu")}</th>
                <th className="px-6 py-4 text-center">{t("employer_analytics_041", "CV ứng tuyển")}</th>
                <th className="px-6 py-4 text-center">{t("employer_analytics_042", "Tỷ lệ nộp")}</th>
                <th className="px-6 py-4 text-center">{t("employer_analytics_043", "Trúng tuyển")}</th>
                <th className="px-6 py-4 text-right">{t("employer_analytics_044", "Trạng thái")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {jobRankings.map((job) => (
                <tr key={job.id} className="hover:bg-gray-50/80 transition">
                  <td className="px-6 py-4">
                    <span className="font-bold text-gray-900 text-sm block">{job.title}</span>
                    <span className="text-xs text-gray-400">{t("employer_analytics_045", "Đăng ngày:")} {job.postedDate}</span>
                  </td>

                  <td className="px-6 py-4 font-semibold text-gray-600">
                    {job.category}
                  </td>

                  <td className="px-6 py-4 text-center font-bold text-gray-800">
                    {job.views.toLocaleString()}
                  </td>

                  <td className="px-6 py-4 text-center font-bold text-purple-700">
                    {job.saves.toLocaleString()}
                  </td>

                  <td className="px-6 py-4 text-center">
                    <span className="bg-teal-50 text-teal-700 font-bold px-2.5 py-1 rounded-lg">
                      {job.applies} CV
                    </span>
                  </td>

                  <td className="px-6 py-4 text-center font-extrabold text-emerald-600">
                    {job.applyRate}
                  </td>

                  <td className="px-6 py-4 text-center">
                    <span className="bg-emerald-100 text-emerald-800 font-black px-2.5 py-1 rounded-lg">
                      {job.hired} {t("employer_analytics_046", "người")}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-right">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full uppercase ${
                      job.status === "ACTIVE" 
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
                        : "bg-gray-100 text-gray-600"
                    }`}>
                      {job.status === "ACTIVE" ? t("employer_analytics_047", "Đang tuyển") : t("employer_analytics_048", "Đã đóng")}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Lịch sử các chiến dịch & đợt tuyển dụng */}
      <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-gray-900 flex items-center gap-2 pb-3 border-b border-gray-100">
          <Clock className="w-5 h-5 text-emerald-600" />
          {t("employer_analytics_049", "Lịch sử các đợt tuyển dụng & Kết quả KPI")}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {campaigns.map((camp, idx) => (
            <div key={idx} className="p-5 bg-gray-50 rounded-2xl border border-gray-100 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-gray-900 text-sm">{camp.name}</h3>
                <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-0.5 rounded-full uppercase">
                  {camp.status}
                </span>
              </div>
              <p className="text-xs text-gray-500 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-gray-400" />
                {camp.period}
              </p>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-200/60 text-xs">
                <div>
                  <span className="text-gray-400 text-xs uppercase font-bold block">{t("employer_analytics_050", "Chỉ tiêu")}</span>
                  <span className="font-bold text-gray-700">{camp.targetHires} {t("employer_analytics_046", "người")}</span>
                </div>
                <div>
                  <span className="text-gray-400 text-xs uppercase font-bold block">{t("employer_analytics_051", "Thực đạt")}</span>
                  <span className="font-black text-emerald-700">{camp.actualHires} {t("employer_analytics_046", "người")}</span>
                </div>
                <div>
                  <span className="text-gray-400 text-xs uppercase font-bold block">{t("employer_analytics_052", "Tỷ lệ KPI")}</span>
                  <span className="font-black text-emerald-600">{camp.completionRate}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
