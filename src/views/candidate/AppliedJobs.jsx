import React, { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import applyingService from "services/applyingService";
import CandidateAccountSidebar from "components/Sidebar/CandidateAccountSidebar";
import EmptyState from "components/common/EmptyState";

export default function AppliedJobs() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get("tab") || "applied";
  const [activeTab, setActiveTab] = useState(initialTab);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchApplications = async () => {
      try {
        setLoading(true);
        const res = await applyingService.getMyApplications();
        const data = res?.data?.data || [];
        if (active) setApplications(data);
      } catch (err) {
        console.error(err);
        toast.error(t("applied_jobs_001", "Không thể tải lịch sử ứng tuyển"));
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchApplications();
    return () => { active = false; };
  }, []);

  const renderStatusBadge = (status) => {
    switch (status) {
      case "SHORTLISTED":
      case "INTERVIEWING":
      case "HIRED":
        return (
          <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold px-3 py-1 rounded-full inline-flex items-center gap-1.5">
            <i className="fas fa-check-circle text-emerald-500"></i>
            <span>{t("applied_jobs_002", "Đã trúng tuyển / Mời phỏng vấn")}</span>
          </span>
        );
      case "REJECTED":
        return (
          <span className="bg-red-50 text-red-700 border border-red-200 text-xs font-bold px-3 py-1 rounded-full inline-flex items-center gap-1.5">
            <i className="fas fa-times-circle text-red-500"></i>
            <span>{t("applied_jobs_003", "Chưa phù hợp")}</span>
          </span>
        );
      case "VIEWED":
        return (
          <span className="bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold px-3 py-1 rounded-full inline-flex items-center gap-1.5">
            <i className="fas fa-eye text-blue-500"></i>
            <span>{t("applied_jobs_004", "NTD đã xem hồ sơ")}</span>
          </span>
        );
      default:
        return (
          <span className="bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold px-3 py-1 rounded-full inline-flex items-center gap-1.5">
            <i className="fas fa-clock text-amber-500"></i>
            <span>{t("applied_jobs_005", "Đã gửi hồ sơ")}</span>
          </span>
        );
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen pt-20 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Sidebar */}
          <div className="lg:col-span-4 xl:col-span-3">
            <CandidateAccountSidebar />
          </div>

          {/* Right Main Content */}
          <main className="lg:col-span-8 xl:col-span-9 space-y-6">
            
            {/* Header Title */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">
                {t("applied_jobs_006", "Việc làm của tôi")}
              </h1>
              <p className="text-xs text-gray-500 mt-1">
                {t("applied_jobs_007", "Theo dõi tiến độ xét duyệt hồ sơ ứng tuyển và danh sách công việc bạn quan tâm")}
              </p>

              {/* Tabs with badge counts */}
              <div className="flex items-center gap-4 mt-6 border-b border-gray-100 overflow-x-auto">
                <button
                  onClick={() => { setActiveTab("applied"); setSearchParams({ tab: "applied" }); }}
                  className={`pb-3 text-xs font-bold transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
                    activeTab === "applied"
                      ? "text-emerald-600 border-emerald-600 font-extrabold"
                      : "text-gray-500 border-transparent hover:text-gray-800"
                  }`}
                >
                  <span>{t("applied_jobs_008", "Đã ứng tuyển")}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    activeTab === "applied" ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 text-gray-600"
                  }`}>
                    {applications.length}
                  </span>
                </button>

                <button
                  onClick={() => { setActiveTab("saved"); setSearchParams({ tab: "saved" }); }}
                  className={`pb-3 text-xs font-bold transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
                    activeTab === "saved"
                      ? "text-emerald-600 border-emerald-600 font-extrabold"
                      : "text-gray-500 border-transparent hover:text-gray-800"
                  }`}
                >
                  <span>{t("applied_jobs_009", "Đã lưu")}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    activeTab === "saved" ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 text-gray-600"
                  }`}>
                    3
                  </span>
                </button>

                <button
                  onClick={() => { setActiveTab("viewed"); setSearchParams({ tab: "viewed" }); }}
                  className={`pb-3 text-xs font-bold transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
                    activeTab === "viewed"
                      ? "text-emerald-600 border-emerald-600 font-extrabold"
                      : "text-gray-500 border-transparent hover:text-gray-800"
                  }`}
                >
                  <span>{t("applied_jobs_010", "Đã xem gần đây")}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                    6
                  </span>
                </button>
              </div>

              {/* Informational tip banner */}
              <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl p-3.5 mt-4 flex items-center gap-2.5 text-xs text-emerald-800">
                <i className="fas fa-info-circle text-emerald-600 flex-shrink-0"></i>
                <span>{t("applied_jobs_011", "Các tin tuyển dụng bạn đã nộp đơn sẽ được lưu trữ và cập nhật trạng thái liên tục trong vòng 12 tháng.")}</span>
              </div>
            </div>

            {/* List Table / Cards */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              {loading ? (
                <div className="py-20 text-center text-gray-400">
                  <i className="fas fa-circle-notch fa-spin text-3xl text-emerald-600 mb-3"></i>
                  <p className="text-sm font-medium">{t("applied_jobs_012", "Đang tải danh sách hồ sơ ứng tuyển...")}</p>
                </div>
              ) : activeTab === "applied" ? (
                applications.length > 0 ? (
                  <div className="divide-y divide-gray-100">
                    {applications.map((app) => (
                      <div key={app.id} className="p-6 hover:bg-gray-50/80 transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        
                        <div className="flex items-start gap-4">
                          <div className="w-14 h-14 rounded-xl bg-gray-50 border border-gray-100 p-2 flex items-center justify-center flex-shrink-0">
                            {app.companyLogo ? (
                              <img src={app.companyLogo} alt="logo" className="w-full h-full object-contain rounded-lg" />
                            ) : (
                              <i className="fas fa-building text-gray-400 text-xl"></i>
                            )}
                          </div>

                          <div>
                            <Link to={`/candidate/jobs/${app.jobPostId}`} className="text-base font-bold text-gray-900 hover:text-emerald-600 transition-colors">
                              {app.jobTitle || t("applied_jobs_013", "Vị trí tuyển dụng")}
                            </Link>
                            <p className="text-xs font-semibold text-gray-500 mt-0.5">
                              {app.companyName || t("applied_jobs_014", "Doanh nghiệp")}
                            </p>
                            <div className="flex items-center gap-3 text-xs text-gray-400 mt-2">
                              <span><i className="far fa-calendar-alt mr-1"></i> {t("applied_jobs_015", "Ứng tuyển:")} {app.appliedAt ? new Date(app.appliedAt).toLocaleDateString("vi-VN") : "N/A"}</span>
                              <span>•</span>
                              <span><i className="fas fa-file-pdf mr-1"></i> {t("applied_jobs_016", "CV đã nộp")}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3">
                          {renderStatusBadge(app.status)}
                          <Link
                            to={`/candidate/jobs/${app.jobPostId}`}
                            className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                          >
                            <span>{t("applied_jobs_017", "Xem lại JD")}</span>
                            <i className="fas fa-arrow-right text-[9px]"></i>
                          </Link>
                        </div>

                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon="fas fa-paper-plane"
                    title={t("applied_jobs_018", "Bạn chưa ứng tuyển vị trí nào")}
                    description={t("applied_jobs_019", "Khám phá ngay hàng trăm cơ hội việc làm hấp dẫn đang mở tuyển.")}
                    actionText={t("applied_jobs_020", "Khám phá việc làm")}
                    actionLink="/candidate/jobs"
                  />
                )
              ) : (
                <EmptyState
                  icon="fas fa-bookmark"
                  title={t("applied_jobs_021", "Danh sách đang trống")}
                  description={t("applied_jobs_022", "Hãy lưu các tin tuyển dụng bạn quan tâm để dễ dàng xem lại bất cứ lúc nào.")}
                  actionText={t("applied_jobs_023", "Tìm việc làm ngay")}
                  actionLink="/candidate/jobs"
                />
              )}
            </div>

          </main>

        </div>
      </div>
    </div>
  );
}