import { useTranslation } from "react-i18next";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import CandidateAccountSidebar from "components/Sidebar/CandidateAccountSidebar";
import EmptyState from "components/common/EmptyState";

// ponytail: sample data only, this screen has no invitations API yet; wire it before launch.
const MOCK_INVITATIONS = [
  {
    id: 1,
    companyName: "Công ty TNHH Thương mại Ánh Dương",
    companyLogo: "https://ui-avatars.com/api/?name=AD&background=e3eae2&color=4a644a&size=100&bold=true",
    position: "Nhân viên kinh doanh",
    salary: "10 - 15 Triệu",
    location: "Cầu Giấy, Hà Nội",
    createdAt: "2026-08-20",
    expiredAt: "2026-09-05",
    status: "PENDING",
    message: "Chào bạn, chúng tôi ấn tượng với kinh nghiệm bán hàng của bạn. Công ty đang tuyển nhân viên kinh doanh khu vực Hà Nội, lương cứng cộng hoa hồng và có đào tạo sản phẩm. Trân trọng mời bạn tham gia phỏng vấn!",
  },
  {
    id: 2,
    companyName: "Khách sạn Sông Hàn",
    companyLogo: "https://ui-avatars.com/api/?name=SH&background=e3eae2&color=4a644a&size=100&bold=true",
    position: "Lễ tân khách sạn (ca xoay)",
    salary: "8 - 11 Triệu",
    location: "Sơn Trà, Đà Nẵng",
    createdAt: "2026-08-18",
    expiredAt: "2026-09-01",
    status: "PENDING",
    message: "Chào bạn, khách sạn mong muốn trao đổi với bạn về vị trí lễ tân cho mùa cao điểm quý 4, ưu tiên ứng viên giao tiếp tiếng Anh tốt.",
  },
  {
    id: 3,
    companyName: "Công ty CP Logistics Miền Nam",
    companyLogo: "https://ui-avatars.com/api/?name=LM&background=e3eae2&color=4a644a&size=100&bold=true",
    position: "Nhân viên chứng từ xuất nhập khẩu",
    salary: "11 - 14 Triệu",
    location: "Quận 7, TP. Hồ Chí Minh",
    createdAt: "2026-08-15",
    expiredAt: "2026-08-30",
    status: "PENDING",
    message: "Chào bạn, hồ sơ của bạn phù hợp với vị trí chứng từ xuất nhập khẩu của chúng tôi. Bạn có thể sắp xếp một buổi trao đổi ngắn trong tuần này không?",
  }
];

export default function JobInvitations() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("pending");
  const [invitations, setInvitations] = useState(MOCK_INVITATIONS);

  const handleAccept = (id) => {
    setInvitations(invitations.map(inv => inv.id === id ? { ...inv, status: "ACCEPTED" } : inv));
    toast.success(t("job_invitations_001", "Đã chấp nhận lời mời và chia sẻ CV với Nhà tuyển dụng!"));
  };

  const handleDecline = (id) => {
    setInvitations(invitations.map(inv => inv.id === id ? { ...inv, status: "DECLINED" } : inv));
    toast.info(t("job_invitations_002", "Đã từ chối lời mời công việc"));
  };

  const pendingList = invitations.filter(i => i.status === "PENDING");
  const acceptedList = invitations.filter(i => i.status === "ACCEPTED");
  const declinedList = invitations.filter(i => i.status === "DECLINED");

  const currentList = activeTab === "pending" ? pendingList : (activeTab === "accepted" ? acceptedList : declinedList);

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
                {t("job_invitations_003", "Lời mời công việc từ Nhà tuyển dụng")}
              </h1>
              <p className="text-xs text-gray-500 mt-1">
                {t("job_invitations_004", "Các doanh nghiệp chủ động tìm thấy hồ sơ của bạn và gửi lời mời phỏng vấn trực tiếp")}
              </p>

              {/* Tabs */}
              <div className="flex items-center gap-4 mt-6 border-b border-gray-100 overflow-x-auto">
                <button
                  onClick={() => setActiveTab("pending")}
                  className={`pb-3 text-xs font-bold transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
                    activeTab === "pending"
                      ? "text-emerald-600 border-emerald-600 font-extrabold"
                      : "text-gray-500 border-transparent hover:text-gray-800"
                  }`}
                >
                  <span>{t("job_invitations_005", "Đang chờ phản hồi")}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    activeTab === "pending" ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 text-gray-600"
                  }`}>
                    {pendingList.length}
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab("accepted")}
                  className={`pb-3 text-xs font-bold transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
                    activeTab === "accepted"
                      ? "text-emerald-600 border-emerald-600 font-extrabold"
                      : "text-gray-500 border-transparent hover:text-gray-800"
                  }`}
                >
                  <span>{t("job_invitations_006", "Đã chấp nhận")}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    activeTab === "accepted" ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 text-gray-600"
                  }`}>
                    {acceptedList.length}
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab("declined")}
                  className={`pb-3 text-xs font-bold transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
                    activeTab === "declined"
                      ? "text-emerald-600 border-emerald-600 font-extrabold"
                      : "text-gray-500 border-transparent hover:text-gray-800"
                  }`}
                >
                  <span>{t("job_invitations_007", "Đã từ chối / Hết hạn")}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                    {declinedList.length}
                  </span>
                </button>
              </div>

              <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl p-3.5 mt-4 flex items-center gap-2.5 text-xs text-emerald-800">
                <i className="fas fa-shield-alt text-emerald-600 flex-shrink-0"></i>
                <span>{t("job_invitations_008", "Chế độ ẩn danh bảo vệ thông tin liên hệ của bạn cho đến khi bạn đồng ý chia sẻ CV với Nhà tuyển dụng.")}</span>
              </div>
            </div>

            {/* Invitations List */}
            <div className="space-y-4">
              {currentList.length > 0 ? (
                currentList.map((inv) => (
                  <div key={inv.id} className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm hover:border-emerald-500 transition-all space-y-4">
                    
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="w-14 h-14 rounded-xl bg-gray-50 border border-gray-100 p-2 flex items-center justify-center flex-shrink-0 shadow-sm">
                          <img src={inv.companyLogo} alt="logo" className="w-full h-full object-contain rounded-lg" />
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{inv.companyName}</span>
                          <h3 className="text-base font-bold text-gray-900">{inv.position}</h3>
                          <div className="flex items-center gap-3 text-xs text-gray-400 mt-1">
                            <span className="text-emerald-600 font-semibold">{inv.salary}</span>
                            <span>•</span>
                            <span>{inv.location}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right text-xs text-gray-400">
                        <p>{t("job_invitations_009", "Hạn phản hồi:")} <strong className="text-red-600">{new Date(inv.expiredAt).toLocaleDateString("vi-VN")}</strong></p>
                      </div>
                    </div>

                    {/* HR Message */}
                    <div className="bg-gray-50 p-4 rounded-xl text-xs sm:text-sm text-gray-700 leading-relaxed border border-gray-100 italic">
                      <i className="fas fa-quote-left text-gray-300 mr-2"></i>
                      {inv.message}
                    </div>

                    {/* Actions */}
                    {inv.status === "PENDING" && (
                      <div className="flex items-center justify-end gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => handleDecline(inv.id)}
                          className="px-4 py-2 text-xs font-bold text-gray-500 hover:bg-gray-100 rounded-xl transition-colors"
                        >
                          {t("job_invitations_010", "Từ chối")}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAccept(inv.id)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-2"
                        >
                          <i className="fas fa-check"></i>
                          <span>{t("job_invitations_011", "Chấp nhận & Chia sẻ CV")}</span>
                        </button>
                      </div>
                    )}

                    {inv.status === "ACCEPTED" && (
                      <div className="pt-2 text-right">
                        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 inline-flex items-center gap-1.5">
                          <i className="fas fa-check-circle"></i> {t("job_invitations_012", "Đã kết nối với Nhà tuyển dụng")}
                        </span>
                      </div>
                    )}

                    {inv.status === "DECLINED" && (
                      <div className="pt-2 text-right">
                        <span className="text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5">
                          <i className="fas fa-ban"></i> {t("job_invitations_013", "Đã từ chối lời mời")}
                        </span>
                      </div>
                    )}

                  </div>
                ))
              ) : (
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                  <EmptyState
                    icon="fas fa-envelope-open-text"
                    title={t("job_invitations_014", "Chưa có lời mời công việc nào")}
                    description={t("job_invitations_015", "Hãy bật chế độ 'Cho phép tìm kiếm CV' và hoàn thiện hồ sơ để nhận lời mời từ các nhà tuyển dụng công nghệ hàng đầu.")}
                  />
                </div>
              )}
            </div>

          </main>

        </div>
      </div>
    </div>
  );
}
