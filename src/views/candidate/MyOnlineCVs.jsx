import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import CandidateAccountSidebar from "components/Sidebar/CandidateAccountSidebar";
import EmptyState from "components/common/EmptyState";

const INITIAL_CVS = [
  {
    id: 1,
    title: "CV Fresher Java Spring Boot 2026",
    template: "Modern Tech Developer",
    updatedAt: "2026-08-22",
    viewsCount: 14,
    color: "#00b14f",
    isDefault: true,
  },
  {
    id: 2,
    title: "CV Frontend ReactJS Developer",
    template: "Minimal Clean ATS",
    updatedAt: "2026-08-15",
    viewsCount: 5,
    color: "#2e6be6",
    isDefault: false,
  }
];

export default function MyOnlineCVs() {
  const navigate = useNavigate();
  const [cvList, setCvList] = useState(INITIAL_CVS);

  const handleDelete = (id) => {
    setCvList(cvList.filter(c => c.id !== id));
    toast.success("Đã xóa bản CV trực tuyến");
  };

  const handleSetDefault = (id) => {
    setCvList(cvList.map(c => ({ ...c, isDefault: c.id === id })));
    toast.success("Đã đặt làm CV trực tuyến mặc định!");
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
                  CV Trực Tuyến Đã Tạo
                </h1>
                <p className="text-xs text-gray-500 mt-1">
                  Quản lý các bản CV bạn đã soạn thảo online trên hệ thống IT Job
                </p>
              </div>

              <Link
                to="/candidate/cv-templates"
                className="bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-2 flex-shrink-0"
              >
                <i className="fas fa-plus"></i>
                <span>Tạo CV mới</span>
              </Link>
            </div>

            {/* List of Online CVs */}
            {cvList.length > 0 ? (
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
                        <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                          {cv.template}
                        </span>
                        {cv.isDefault ? (
                          <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                            Mặc định
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSetDefault(cv.id)}
                            className="text-[11px] font-semibold text-gray-400 hover:text-emerald-600"
                          >
                            Đặt mặc định
                          </button>
                        )}
                      </div>

                      <h3 className="text-base font-bold text-gray-900 mb-2">
                        {cv.title}
                      </h3>

                      <div className="flex items-center gap-4 text-xs text-gray-400 pb-4 border-b border-gray-100">
                        <span><i className="far fa-calendar-alt mr-1"></i> {new Date(cv.updatedAt).toLocaleDateString("vi-VN")}</span>
                        <span>•</span>
                        <span><i className="fas fa-eye mr-1"></i> {cv.viewsCount} lượt xem</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="pt-4 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/candidate/cv-builder?template=${cv.id}`)}
                          className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs px-3.5 py-2 rounded-xl transition-colors flex items-center gap-1.5"
                        >
                          <i className="fas fa-edit"></i>
                          <span>Chỉnh sửa</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => toast.info("Đang chuẩn bị tải xuống...")}
                          className="p-2 text-gray-400 hover:text-gray-700 rounded-xl hover:bg-gray-100 transition-colors"
                          title="Tải PDF"
                        >
                          <i className="fas fa-download text-xs"></i>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDelete(cv.id)}
                        className="p-2 text-gray-400 hover:text-red-600 rounded-xl hover:bg-red-50 transition-colors"
                        title="Xóa CV"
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
                title="Chưa có bản CV online nào"
                description="Hãy bắt đầu tạo ngay một bản CV chuẩn công nghệ thông tin từ các mẫu thiết kế có sẵn."
                actionText="Chọn mẫu CV ngay"
                actionLink="/candidate/cv-templates"
              />
            )}

          </main>

        </div>
      </div>
    </div>
  );
}
