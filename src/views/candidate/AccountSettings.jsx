import { useTranslation } from "react-i18next";
import React, { useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "context/AuthContext";
import authService from "services/authService";
import CandidateAccountSidebar from "components/Sidebar/CandidateAccountSidebar";
import { validatePassword } from "utils/passwordValidator";
import { getErrorMessage } from "utils/errorHandler";
import PasswordValidationGuide from "components/common/PasswordValidationGuide";

const EMPTY = { oldPassword: "", newPassword: "", confirmPassword: "" };

function PasswordField({ id, label, value, onChange, error, autoComplete, children }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-gray-700">
        {label} <span className="text-red-500">*</span>
      </label>
      <div className="relative">
        <input
          id={id}
          type={show ? "text" : "password"}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full rounded-xl border bg-white px-4 py-2.5 pr-11 text-sm outline-none transition focus:ring-2 ${
            error ? "border-red-400 focus:border-red-500 focus:ring-red-100" : "border-gray-200 focus:border-emerald-500 focus:ring-emerald-100"
          }`}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-gray-400 hover:text-gray-700"
          aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
        >
          <i className={`fas ${show ? "fa-eye-slash" : "fa-eye"} text-sm`} aria-hidden="true" />
        </button>
      </div>
      {error && <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
      {children}
    </div>
  );
}

export default function AccountSettings() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: undefined }));
  };

  const validate = () => {
    const er = {};
    if (!form.oldPassword) er.oldPassword = t("account_settings_old_required", "Vui lòng nhập mật khẩu hiện tại.");
    if (!form.newPassword) er.newPassword = t("account_settings_new_required", "Vui lòng nhập mật khẩu mới.");
    else if (!validatePassword(form.newPassword).isValid)
      er.newPassword = t("account_settings_002", "Mật khẩu mới phải có ít nhất 8 ký tự, 1 chữ HOA, 1 chữ thường, 1 số và 1 ký tự đặc biệt.");
    else if (form.newPassword === form.oldPassword)
      er.newPassword = t("error_same_password", "Mật khẩu mới phải khác mật khẩu hiện tại.");
    if (!form.confirmPassword) er.confirmPassword = t("account_settings_confirm_required", "Vui lòng nhập lại mật khẩu mới.");
    else if (form.confirmPassword !== form.newPassword) er.confirmPassword = t("account_settings_003", "Mật khẩu xác nhận không khớp!");
    return er;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) return;
    setSaving(true);
    try {
      await authService.changePassword(form);
      setForm(EMPTY);
      toast.success(t("account_settings_004", "Đổi mật khẩu thành công!"));
    } catch (error) {
      const code = error.response?.data?.code;
      const message = getErrorMessage(error, t, "error_internal_error");
      // Show the server's answer under the field it is about.
      if (code === "AUTH_014") setErrors({ oldPassword: message });
      else if (code === "AUTH_015") setErrors({ confirmPassword: message });
      else if (code === "AUTH_016" || error.response?.status === 400) setErrors({ newPassword: message });
      else toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20 pt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4 xl:col-span-3">
            <CandidateAccountSidebar />
          </div>

          <main className="space-y-6 lg:col-span-8 xl:col-span-9">
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h1 className="text-xl font-extrabold text-gray-900 sm:text-2xl">{t("account_settings_title", "Cài đặt tài khoản")}</h1>
              <p className="mt-1 text-sm text-gray-500">{t("account_settings_subtitle", "Thông tin đăng nhập và mật khẩu của bạn.")}</p>
            </div>

            <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="flex items-center gap-2 border-b border-gray-100 pb-3 text-base font-bold text-gray-900">
                <i className="fas fa-user-shield text-emerald-600" aria-hidden="true" />
                {t("account_settings_009", "Thông tin tài khoản")}
              </h2>
              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <dt className="mb-1 text-sm font-semibold text-gray-700">{t("account_settings_010", "Email đăng nhập")}</dt>
                  <dd className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-600">{user?.email || "—"}</dd>
                  <p className="mt-1 text-xs text-gray-400">{t("account_settings_011", "Email dùng để đăng nhập và không thể thay đổi")}</p>
                </div>
                <div>
                  <dt className="mb-1 text-sm font-semibold text-gray-700">{t("account_settings_012", "Họ và tên")}</dt>
                  <dd className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-600">{user?.fullName || "—"}</dd>
                  <p className="mt-1 text-xs text-gray-400">{t("account_settings_name_hint", "Sửa họ tên ở trang Hồ sơ cá nhân.")}</p>
                </div>
              </dl>
            </section>

            <section className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="flex items-center gap-2 border-b border-gray-100 pb-3 text-base font-bold text-gray-900">
                <i className="fas fa-key text-emerald-600" aria-hidden="true" />
                {t("account_settings_021", "Đổi mật khẩu")}
              </h2>
              <form onSubmit={handleSubmit} noValidate className="max-w-md space-y-4">
                {/* lets password managers tie the new password to this account */}
                <input type="email" value={user?.email || ""} autoComplete="username" readOnly hidden />
                <PasswordField
                  id="oldPassword"
                  label={t("account_settings_022", "Mật khẩu hiện tại")}
                  value={form.oldPassword}
                  onChange={set("oldPassword")}
                  error={errors.oldPassword}
                  autoComplete="current-password"
                />
                <PasswordField
                  id="newPassword"
                  label={t("account_settings_023", "Mật khẩu mới")}
                  value={form.newPassword}
                  onChange={set("newPassword")}
                  error={errors.newPassword}
                  autoComplete="new-password"
                >
                  {form.newPassword && <div className="mt-2"><PasswordValidationGuide password={form.newPassword} /></div>}
                </PasswordField>
                <PasswordField
                  id="confirmPassword"
                  label={t("account_settings_024", "Xác nhận mật khẩu mới")}
                  value={form.confirmPassword}
                  onChange={set("confirmPassword")}
                  error={errors.confirmPassword}
                  autoComplete="new-password"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && <i className="fas fa-circle-notch fa-spin" aria-hidden="true" />}
                  {t("account_settings_025", "Cập nhật mật khẩu")}
                </button>
              </form>
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}
