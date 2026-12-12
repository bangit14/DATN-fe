import { useTranslation } from "react-i18next";
import React, { useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "context/AuthContext";
import CandidateAccountSidebar from "components/Sidebar/CandidateAccountSidebar";
import { validatePassword } from "utils/passwordValidator";
import PasswordValidationGuide from "components/common/PasswordValidationGuide";

export default function AccountSettings() {
  const { t } = useTranslation();
  const { user } = useAuth();

  const [allowSearch, setAllowSearch] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [excludedCompanies, setExcludedCompanies] = useState(["Công ty Cũ XYZ"]);
  const [newExcludedCompany, setNewExcludedCompany] = useState("");

  const handlePasswordChange = (e) => {
    e.preventDefault();
    if (!newPassword || !oldPassword) {
      toast.warning(t("account_settings_001", "Vui lòng điền đầy đủ các trường mật khẩu"));
      return;
    }
    const { isValid } = validatePassword(newPassword);
    if (!isValid) {
      toast.error(t("account_settings_002", "Mật khẩu mới phải có ít nhất 8 ký tự, 1 chữ HOA, 1 chữ thường, 1 số và 1 ký tự đặc biệt."));
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error(t("account_settings_003", "Mật khẩu xác nhận không khớp!"));
      return;
    }
    toast.success(t("account_settings_004", "Đổi mật khẩu thành công!"));
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleAddExcludedCompany = (e) => {
    e.preventDefault();
    if (!newExcludedCompany.trim()) return;
    if (excludedCompanies.length >= 5) {
      toast.warning(t("account_settings_005", "Chỉ được loại trừ tối đa 5 công ty"));
      return;
    }
    setExcludedCompanies([...excludedCompanies, newExcludedCompany.trim()]);
    setNewExcludedCompany("");
    toast.success(t("account_settings_006", "Đã thêm công ty vào danh sách chặn"));
  };

  const handleRemoveExcludedCompany = (companyName) => {
    setExcludedCompanies(excludedCompanies.filter((c) => c !== companyName));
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
                {t("account_settings_007", "Cài đặt tài khoản & Quyền riêng tư")}
              </h1>
              <p className="text-xs text-gray-500 mt-1">
                {t("account_settings_008", "Quản lý thông tin bảo mật, trạng thái tìm việc và các thiết lập thông báo")}
              </p>
            </div>

            {/* Account Info */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-gray-900 pb-3 border-b border-gray-100 flex items-center gap-2">
                <i className="fas fa-user-shield text-emerald-600"></i>
                {t("account_settings_009", "Thông tin tài khoản")}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase text-gray-500 block mb-1">{t("account_settings_010", "Email đăng ký")}</label>
                  <input
                    type="text"
                    disabled
                    value={user?.email || ""}
                    className="w-full px-4 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-500 cursor-not-allowed"
                  />
                  <span className="text-xs text-gray-400 mt-1 block">{t("account_settings_011", "Email dùng để đăng nhập và không thể thay đổi")}</span>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-gray-500 block mb-1">{t("account_settings_012", "Họ và Tên")}</label>
                  <input
                    type="text"
                    disabled
                    value={user?.fullName || t("account_settings_013", "Nguyễn Văn A")}
                    className="w-full px-4 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-700 cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            {/* Privacy & Job Search Status */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-6">
              <h3 className="text-base font-bold text-gray-900 pb-3 border-b border-gray-100 flex items-center gap-2">
                <i className="fas fa-eye text-emerald-600"></i>
                {t("account_settings_014", "Cài đặt tìm việc & Chế độ riêng tư")}
              </h3>

              {/* Allow search toggle */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h4 className="text-sm font-bold text-gray-900">{t("account_settings_015", "Cho phép Nhà tuyển dụng tìm kiếm hồ sơ")}</h4>
                  <p className="text-xs text-gray-500 mt-0.5 max-w-xl">
                    {t("account_settings_016", "Khi bật tính năng này, hồ sơ và CV mặc định của bạn sẽ xuất hiện trên hệ thống tìm kiếm ứng viên của các đối tác doanh nghiệp uy tín.")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAllowSearch(!allowSearch)}
                  className={`w-12 h-7 flex items-center rounded-full p-1 duration-300 cursor-pointer flex-shrink-0 ${
                    allowSearch ? "bg-emerald-600 justify-end" : "bg-gray-300 justify-start"
                  }`}
                >
                  <div className="bg-white w-5 h-5 rounded-full shadow-md"></div>
                </button>
              </div>

              {/* Excluded Companies */}
              <div className="pt-4 border-t border-gray-100 space-y-3">
                <h4 className="text-sm font-bold text-gray-900">{t("account_settings_017", "Không nhận lời mời công việc từ doanh nghiệp (Chặn)")}</h4>
                <p className="text-xs text-gray-500">
                  {t("account_settings_018", "Các công ty trong danh sách này sẽ không thể tìm thấy hồ sơ của bạn và không thể gửi lời mời (Tối đa 5 công ty).")}
                </p>

                <form onSubmit={handleAddExcludedCompany} className="flex gap-2 max-w-md">
                  <input
                    type="text"
                    placeholder={t("account_settings_019", "Nhập tên công ty muốn chặn...")}
                    value={newExcludedCompany}
                    onChange={(e) => setNewExcludedCompany(e.target.value)}
                    className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:bg-white focus:border-emerald-500 outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-gray-800 hover:bg-black text-white text-xs font-bold px-4 py-2 rounded-xl transition-all"
                  >
                    {t("account_settings_020", "Thêm")}
                  </button>
                </form>

                <div className="flex flex-wrap gap-2 pt-2">
                  {excludedCompanies.map((comp) => (
                    <span key={comp} className="inline-flex items-center gap-2 bg-gray-100 text-gray-800 text-xs px-3 py-1.5 rounded-xl">
                      <span>{comp}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveExcludedCompany(comp)}
                        className="text-gray-400 hover:text-red-500"
                      >
                        &times;
                      </button>
                    </span>
                  ))}
                </div>
              </div>

            </div>

            {/* Change Password */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-gray-900 pb-3 border-b border-gray-100 flex items-center gap-2">
                <i className="fas fa-key text-emerald-600"></i>
                {t("account_settings_021", "Đổi mật khẩu")}
              </h3>

              <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
                <div>
                  <label className="text-xs font-bold uppercase text-gray-500 block mb-1">{t("account_settings_022", "Mật khẩu hiện tại")}</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:border-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-gray-500 block mb-1">{t("account_settings_023", "Mật khẩu mới")}</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:border-emerald-500 outline-none"
                  />
                  <div className="mt-2">
                    <PasswordValidationGuide password={newPassword} />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-gray-500 block mb-1">{t("account_settings_024", "Xác nhận mật khẩu mới")}</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:border-emerald-500 outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow transition-all"
                >
                  {t("account_settings_025", "Cập nhật mật khẩu")}
                </button>
              </form>
            </div>

            {/* Danger Zone: Delete Account */}
            <div className="bg-red-50/60 border border-red-200 rounded-2xl p-6 sm:p-8 space-y-3">
              <h3 className="text-base font-bold text-red-700 flex items-center gap-2">
                <i className="fas fa-exclamation-triangle"></i>
                {t("account_settings_026", "Khu vực nhạy cảm")}
              </h3>
              <p className="text-xs text-red-600 leading-relaxed max-w-xl">
                {t("account_settings_027", "Sau khi xóa tài khoản, tất cả dữ liệu hồ sơ, CV và lịch sử ứng tuyển của bạn sẽ bị vô hiệu hóa hoàn toàn và không thể khôi phục lại.")}
              </p>
              <button
                type="button"
                onClick={() => toast.error(t("account_settings_028", "Tính năng xóa tài khoản yêu cầu liên hệ Quản trị viên hệ thống"))}
                className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-sm transition-all"
              >
                {t("account_settings_029", "Yêu cầu xóa tài khoản")}
              </button>
            </div>

          </main>

        </div>
      </div>
    </div>
  );
}
