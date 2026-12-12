import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import authService from "services/authService";

export default function Settings() {
  const { t } = useTranslation();
  
  const [currentUser, setCurrentUser] = useState(null);
  const [passwords, setPasswords] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [loading, setLoading] = useState(false);

  // State để quản lý việc ẩn/hiện mật khẩu cho từng trường
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    const user = authService.getCurrentUser();
    if (user) {
      setCurrentUser(user);
    }
  }, []);

  const handleChange = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error(t('password_mismatch') || t("settings_001", "Mật khẩu xác nhận không khớp"));
      return;
    }
    if (passwords.newPassword.length < 6) {
      toast.error(t('password_too_short') || t("settings_002", "Mật khẩu phải từ 6 ký tự trở lên"));
      return;
    }

    try {
      setLoading(true);
      await authService.changePassword({
        oldPassword: passwords.oldPassword,
        newPassword: passwords.newPassword,
        confirmPassword: passwords.confirmPassword
      });

      toast.success(t('change_password_success') || t("settings_003", "Đổi mật khẩu thành công"));
      
      setPasswords({ oldPassword: "", newPassword: "", confirmPassword: "" });

    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.message || t('error');
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Admin Profile Overview */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col items-center text-center">
        <div className="w-20 h-20 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 text-3xl font-black shadow-sm mb-4">
          {currentUser?.fullName ? currentUser.fullName.charAt(0).toUpperCase() : "A"}
        </div>
        <h3 className="text-lg font-bold text-gray-900 uppercase">
          {currentUser?.fullName || "Administrator"}
        </h3>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider mt-2 mb-4">
          <i className="fas fa-shield-alt text-xs"></i>
          <span>{currentUser?.role || "SYSTEM_ADMIN"}</span>
        </div>
        <div className="w-full pt-4 border-t border-gray-100 text-xs text-gray-500 flex items-center justify-center gap-2">
          <i className="fas fa-envelope text-gray-400"></i>
          <span>{currentUser?.email}</span>
        </div>
      </div>

      {/* Change Password Form */}
      <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-white">
          <div className="text-xs font-semibold text-gray-500 flex items-center gap-2">
            <i className="fas fa-key text-emerald-600"></i>
            <span>{t('change_password_security', 'Đổi mật khẩu bảo mật')}</span>
          </div>
        </div>

        <form onSubmit={handleChangePassword} className="p-6 space-y-4">
          {/* Current Password */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              {t('current_password', 'Mật khẩu hiện tại')} <span className="text-red-500">*</span>
            </label>
            <div className="relative flex items-center">
              <i className="fas fa-lock absolute left-3.5 text-gray-400 text-xs"></i>
              <input
                type={showOldPassword ? "text" : "password"}
                name="oldPassword"
                required
                value={passwords.oldPassword}
                onChange={handleChange}
                placeholder={t('enter_current_pwd', 'Nhập mật khẩu hiện tại')}
                className="w-full pl-9 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowOldPassword(!showOldPassword)}
                className="absolute right-3 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer"
              >
                <i className={`fas ${showOldPassword ? "fa-eye-slash" : "fa-eye"} text-xs`}></i>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* New Password */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t('new_password', 'Mật khẩu mới')} <span className="text-red-500">*</span>
              </label>
              <div className="relative flex items-center">
                <i className="fas fa-lock absolute left-3.5 text-gray-400 text-xs"></i>
                <input
                  type={showNewPassword ? "text" : "password"}
                  name="newPassword"
                  required
                  value={passwords.newPassword}
                  onChange={handleChange}
                  placeholder={t('enter_new_pwd', 'Nhập mật khẩu mới')}
                  className="w-full pl-9 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer"
                >
                  <i className={`fas ${showNewPassword ? "fa-eye-slash" : "fa-eye"} text-xs`}></i>
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t('confirm_new_password', 'Xác nhận mật khẩu mới')} <span className="text-red-500">*</span>
              </label>
              <div className="relative flex items-center">
                <i className="fas fa-lock absolute left-3.5 text-gray-400 text-xs"></i>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  required
                  value={passwords.confirmPassword}
                  onChange={handleChange}
                  placeholder={t('confirm_new_password_placeholder', 'Nhập lại mật khẩu mới')}
                  className="w-full pl-9 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer"
                >
                  <i className={`fas ${showConfirmPassword ? "fa-eye-slash" : "fa-eye"} text-xs`}></i>
                </button>
              </div>
            </div>
          </div>

          <div className="pt-3">
            <button
              type="submit"
              disabled={loading}
              className="bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-xs uppercase px-5 py-2.5 rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <i className="fas fa-circle-notch fa-spin text-xs"></i>
                  <span>{t('updating', 'Đang cập nhật...')}</span>
                </>
              ) : (
                <>
                  <i className="fas fa-save text-xs"></i>
                  <span>{t('update_password_btn', 'Cập nhật mật khẩu')}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}