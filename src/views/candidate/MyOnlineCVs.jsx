import { useTranslation } from "react-i18next";
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import CandidateAccountSidebar from "components/Sidebar/CandidateAccountSidebar";
import EmptyState from "components/common/EmptyState";
import cvService from "services/cvService";

export default function MyOnlineCVs() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [cvList, setCvList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadCvs = async () => {
      try {
        setCvList(await cvService.getMyCVs());
      } catch (error) {
        console.error("Could not load candidate CVs:", error);
        toast.error(t("my_online_cvs_001", "Không thể tải danh sách CV."));
      } finally {
        setIsLoading(false);
      }
    };
    loadCvs();
  }, []);

  const handleDeleteFromServer = async (id) => {
    try {
      await cvService.deleteCV(id);
      setCvList((current) => current.filter((cv) => cv.id !== id));
      toast.success(t("my_online_cvs_002", "Đã xóa CV."));
    } catch (error) {
      console.error("Could not delete CV:", error);
      toast.error(t("my_online_cvs_003", "Không thể xóa CV."));
    }
  };

  const handleSetDefaultFromServer = async (id) => {
    try {
      await cvService.setDefaultCV(id);
      setCvList((current) => current.map((cv) => ({ ...cv, isDefault: cv.id === id })));
      toast.success(t("my_online_cvs_004", "Đã đặt CV mặc định."));
    } catch (error) {
      console.error("Could not set default CV:", error);
      toast.error(t("my_online_cvs_005", "Không thể đặt CV mặc định."));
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
            
            {/* Header Banner */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">
                  {t("my_online_cvs_006", "CV Trực Tuyến Đã Tạo")}
                </h1>
                <p className="text-xs text-gray-500 mt-1">
                  {t("my_online_cvs_007", "Quản lý các bản CV bạn đã soạn thảo online trên hệ thống ViecHub")}
                </p>
              </div>

              <Link
                to="/candidate/cv-templates"
                className="bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-2 flex-shrink-0"
              >
                <i className="fas fa-plus"></i>
                <span>{t("my_online_cvs_008", "Tạo CV mới")}</span>
              </Link>
            </div>

            {/* List of Online CVs */}
            {isLoading ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center text-sm text-gray-500">
                {t("my_online_cvs_009", "Đang tải danh sách CV...")}
              </div>
            ) : cvList.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {cvList.map((cv) => (
                  <div 
                    key={cv.id}
                    className={`bg-white rounded-2xl border p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-all ${
                      cv.isDefault ? "border-emerald-500 ring-1 ring-emerald-500" : "border-gray-200"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                          {cv.templateKey || (cv.cvUrl ? t("my_online_cvs_010", "CV đính kèm") : t("my_online_cvs_011", "CV trực tuyến"))}
                        </span>
                        {cv.isDefault ? (
                          <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                            {t("my_online_cvs_012", "Mặc định")}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSetDefaultFromServer(cv.id)}
                            className="text-xs font-semibold text-gray-400 hover:text-emerald-600"
                          >
                            {t("my_online_cvs_013", "Đặt mặc định")}
                          </button>
                        )}
                      </div>

                      <h3 className="text-base font-bold text-gray-900 mb-2">
                        {cv.cvName}
                      </h3>

                      <div className="flex items-center gap-4 text-xs text-gray-400 pb-4 border-b border-gray-100">
                        <span><i className="far fa-calendar-alt mr-1"></i> {new Date(cv.updatedAt || cv.createdAt).toLocaleDateString("vi-VN")}</span>
                        <span>•</span>
                        <span><i className="fas fa-eye mr-1"></i> {cv.viewsCount} {t("my_online_cvs_014", "lượt xem")}</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="pt-4 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/candidate/cv-builder?template=${cv.templateKey || "formal"}&cvId=${cv.id}`)}
                          disabled={!cv.templateKey}
                          className="bg-emerald-50 hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50 text-emerald-700 font-bold text-xs px-3.5 py-2 rounded-xl transition-colors flex items-center gap-1.5"
                        >
                          <i className="fas fa-edit"></i>
                          <span>{t("my_online_cvs_015", "Chỉnh sửa")}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const url = cv.pdfUrl || cv.cvUrl;
                            if (url) window.open(url, "_blank", "noopener,noreferrer");
                            else toast.info(t("my_online_cvs_016", "CV này chưa có tệp PDF để tải."));
                          }}
                          className="p-2 text-gray-400 hover:text-gray-700 rounded-xl hover:bg-gray-100 transition-colors"
                          title={t("my_online_cvs_017", "Tải PDF")}
                        >
                          <i className="fas fa-download text-xs"></i>
                        </button>
                      </div>

                      <button
                        type="button"
                          onClick={() => handleDeleteFromServer(cv.id)}
                        className="p-2 text-gray-400 hover:text-red-600 rounded-xl hover:bg-red-50 transition-colors"
                        title={t("my_online_cvs_018", "Xóa CV")}
                      >
                        <i className="fas fa-trash-alt text-xs"></i>
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon="fas fa-file-invoice"
                title={t("my_online_cvs_019", "Chưa có bản CV online nào")}
                description={t("my_online_cvs_020", "Hãy bắt đầu tạo ngay một bản CV chuẩn công nghệ thông tin từ các mẫu thiết kế có sẵn.")}
                actionText={t("my_online_cvs_021", "Chọn mẫu CV ngay")}
                actionLink="/candidate/cv-templates"
              />
            )}

          </main>

        </div>
      </div>
    </div>
  );
}
