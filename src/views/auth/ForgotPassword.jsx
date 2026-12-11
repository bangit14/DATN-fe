import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";

export default function ForgotPassword() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    // ponytail: no reset-password endpoint exists yet; do not pretend an email was sent.
    toast.info(t("reset_unavailable_toast", "Chức năng khôi phục mật khẩu chưa được kích hoạt. Vui lòng liên hệ quản trị viên để được hỗ trợ."));
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 sm:p-10">
        
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center text-xl mx-auto mb-3 shadow-md shadow-emerald-600/30">
            <i className="fas fa-key"></i>
          </div>
          <h2 className="text-2xl font-extrabold text-gray-900">
            {t("forgot_password", "Quên mật khẩu?")}
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            {t("reset_password_instructions", "Nhập email đã đăng ký để nhận liên kết đặt lại mật khẩu")}
          </p>
        </div>

        {sent ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xl mx-auto">
              <i className="fas fa-paper-plane"></i>
            </div>
            <h3 className="text-sm font-bold text-emerald-900">{t("check_inbox", "Kiểm tra hộp thư của bạn")}</h3>
            <p className="text-xs text-emerald-700 leading-relaxed">
              {t("reset_link_sent", "Chúng tôi đã gửi hướng dẫn đặt lại mật khẩu tới")} <strong>{email}</strong>.
            </p>
            <Link
              to="/auth/login"
              className="inline-block bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-6 py-2.5 rounded-xl transition-all shadow"
            >
              {t("back_to_login", "Quay lại Đăng nhập")}
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                {t("email_label", "Email đăng ký")}
              </label>
              <div className="relative flex items-center">
                <i className="fas fa-envelope absolute left-3.5 text-gray-400 text-xs"></i>
                <input
                  type="email"
                  className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                  placeholder={t("email_placeholder", "name@example.com")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              style={{ backgroundColor: '#00873d', color: '#ffffff' }}
              className="w-full hover:bg-emerald-700 active:bg-emerald-800 font-bold text-xs uppercase tracking-wider py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 mt-2 cursor-pointer"
            >
              <span>{t("send_reset_link", "Gửi liên kết đặt lại mật khẩu")}</span>
            </button>

            <div className="flex items-center justify-between text-xs pt-4 border-t border-gray-100">
              <Link to="/auth/login" className="text-gray-500 hover:text-emerald-600 font-semibold transition-colors">
                <i className="fas fa-arrow-left mr-1"></i> {t("back_to_login", "Quay lại Đăng nhập")}
              </Link>
              <Link to="/auth/register" className="text-emerald-600 hover:text-emerald-700 font-semibold">
                {t("register_now", "Đăng ký tài khoản")}
              </Link>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}