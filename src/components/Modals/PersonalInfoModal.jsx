import { useTranslation } from "react-i18next";
import React, { useState, useEffect, useRef } from "react";

const parseDobParts = (rawDob) => {
  if (!rawDob || typeof rawDob !== "string") {
    return { day: "", month: "", year: "" };
  }
  const trimmed = rawDob.trim();
  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(trimmed);
  if (isoMatch) {
    return {
      year: isoMatch[1],
      month: isoMatch[2].padStart(2, "0"),
      day: isoMatch[3].padStart(2, "0"),
    };
  }
  const vnMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
  if (vnMatch) {
    return {
      day: vnMatch[1].padStart(2, "0"),
      month: vnMatch[2].padStart(2, "0"),
      year: vnMatch[3],
    };
  }
  return { day: "", month: "", year: "" };
};

const getDaysInMonth = (month, year) => {
  const m = parseInt(month, 10);
  if (!m || m < 1 || m > 12) return 31;
  const y = parseInt(year, 10) || 2000;
  return new Date(y, m, 0).getDate();
};

export default function PersonalInfoModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  currentAvatarUrl
}) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    fullName: "",
    headline: "",
    phone: "",
    email: "",
    dob: "",
    gender: "",
    address: ""
  });
  const [dobParts, setDobParts] = useState({ day: "", month: "", year: "" });
  const [dobError, setDobError] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const avatarInputRef = useRef(null);

  useEffect(() => {
    if (isOpen && initialData) {
      const rawDob = initialData.dateOfBirth || initialData.dob || "";
      setFormData({
        fullName: initialData.fullName || "",
        headline: initialData.headline || "",
        phone: initialData.phone || "",
        email: initialData.email || "",
        dob: rawDob,
        gender: initialData.gender || "",
        address: initialData.address || ""
      });
      setDobParts(parseDobParts(rawDob));
      setDobError("");
      setSelectedAvatar(null);
      setAvatarPreview("");
      if (avatarInputRef.current) {
        avatarInputRef.current.value = "";
      }
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const currentYear = new Date().getFullYear();
  const maxBirthYear = currentYear - 15;
  const yearOptions = [];
  for (let y = maxBirthYear; y >= 1950; y -= 1) {
    yearOptions.push(String(y));
  }
  if (dobParts.year && !yearOptions.includes(dobParts.year)) {
    yearOptions.unshift(dobParts.year);
  }

  const maxDays = getDaysInMonth(dobParts.month, dobParts.year);
  const dayOptions = Array.from({ length: maxDays }, (_, idx) =>
    String(idx + 1).padStart(2, "0")
  );
  const monthOptions = Array.from({ length: 12 }, (_, idx) => ({
    value: String(idx + 1).padStart(2, "0"),
    label: t("personal_info_modal_001", "Tháng {{v0}}", { v0: idx + 1 }),
  }));

  const handleDobPartChange = (field, value) => {
    setDobError("");
    const next = { ...dobParts, [field]: value };
    const nextMaxDays = getDaysInMonth(next.month, next.year);
    if (next.day && parseInt(next.day, 10) > nextMaxDays) {
      next.day = String(nextMaxDays).padStart(2, "0");
    }
    setDobParts(next);

    if (next.day && next.month && next.year) {
      setFormData((prev) => ({
        ...prev,
        dob: `${next.year}-${next.month}-${next.day}`,
      }));
    } else if (!next.day && !next.month && !next.year) {
      setFormData((prev) => ({ ...prev, dob: "" }));
    }
  };

  const handleClearDob = () => {
    setDobParts({ day: "", month: "", year: "" });
    setDobError("");
    setFormData((prev) => ({ ...prev, dob: "" }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { day, month, year } = dobParts;
    const filledCount = [day, month, year].filter(Boolean).length;
    if (filledCount > 0 && filledCount < 3) {
      setDobError(t("personal_info_modal_002", "Vui lòng chọn đầy đủ ngày, tháng và năm sinh."));
      return;
    }
    const finalDob = filledCount === 3 ? `${year}-${month}-${day}` : "";
    onSubmit({ ...formData, dob: finalDob }, selectedAvatar);
  };

  const handleAvatarSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      window.alert(t("personal_info_modal_003", "Vui lòng chọn tệp hình ảnh hợp lệ."));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      window.alert(t("personal_info_modal_004", "Ảnh đại diện không được vượt quá 5MB."));
      return;
    }

    setSelectedAvatar(file);
    const reader = new FileReader();
    reader.onload = () => setAvatarPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleCancelAvatarChange = () => {
    setSelectedAvatar(null);
    setAvatarPreview("");
    if (avatarInputRef.current) {
      avatarInputRef.current.value = "";
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-xs">
      <div className="my-4 max-h-[calc(100vh-2rem)] w-full max-w-xl overflow-y-auto rounded-2xl border border-gray-100 bg-white shadow-2xl animate-fadeIn">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/60">
          <h3 className="text-base font-extrabold text-gray-900 flex items-center gap-2">
            <i className="fas fa-user-edit text-emerald-600"></i>
            <span>{t("personal_info_modal_005", "Thông tin cá nhân")}</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-gray-200 text-gray-400 hover:text-gray-700 text-lg flex items-center justify-center cursor-pointer"
          >
            &times;
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-3.5 text-xs">
          {/* Avatar and personal information are saved together. */}
          <div className="flex items-center gap-4 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4 mb-1">
            <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-full bg-[#0f4c81] text-3xl font-black text-white shadow-md">
              {avatarPreview || currentAvatarUrl ? (
                <img
                  src={avatarPreview || currentAvatarUrl}
                  alt={t("personal_info_modal_006", "Ảnh đại diện")}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center">
                  {(formData.fullName || "U").charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-extrabold text-gray-900">{t("personal_info_modal_006", "Ảnh đại diện")}</p>
              <p className="mt-1 text-xs text-gray-500">{t("personal_info_modal_007", "JPG, PNG hoặc WEBP · tối đa 5MB")}</p>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarSelect}
                className="hidden"
              />
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-extrabold text-white transition-colors hover:bg-emerald-700"
                >
                  <i className="fas fa-camera mr-1" />
                  {selectedAvatar ? t("personal_info_modal_008", "Chọn ảnh khác") : t("personal_info_modal_009", "Cập nhật ảnh")}
                </button>
                {selectedAvatar && (
                  <button
                    type="button"
                    onClick={handleCancelAvatarChange}
                    className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-bold text-gray-600 transition-colors hover:bg-gray-50"
                  >
                    {t("personal_info_modal_010", "Hủy ảnh mới")}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="text-gray-700 font-bold block mb-1">{t("personal_info_modal_011", "Họ và Tên *")}</label>
            <input
              type="text"
              required
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 font-semibold text-gray-800"
              placeholder={t("personal_info_modal_012", "Nhập họ và tên")}
            />
          </div>

          <div>
            <label className="text-gray-700 font-bold block mb-1">{t("personal_info_modal_013", "Chức danh / Headline *")}</label>
            <input
              type="text"
              required
              value={formData.headline}
              onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 font-semibold text-gray-800"
              placeholder={t("personal_info_modal_014", "VD: Kế toán viên, Nhân viên kinh doanh")}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-gray-700 font-bold block mb-1">{t("personal_info_modal_015", "Số điện thoại")}</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500"
                placeholder={t("personal_info_modal_016", "Nhập số điện thoại")}
              />
            </div>
            <div>
              <label className="text-gray-700 font-bold block mb-1">{t("personal_info_modal_017", "Giới tính")}</label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500"
              >
                <option value="">{t("personal_info_modal_018", "Chọn giới tính")}</option>
                <option value="MALE">Nam</option>
                <option value="FEMALE">{t("personal_info_modal_019", "Nữ")}</option>
                <option value="UNKNOWN">{t("personal_info_modal_020", "Khác")}</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-gray-700 font-bold">{t("personal_info_modal_021", "Ngày sinh")}</label>
              {(dobParts.day || dobParts.month || dobParts.year) && (
                <button
                  type="button"
                  onClick={handleClearDob}
                  className="text-xs font-semibold text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                >
                  {t("personal_info_modal_022", "Xóa")}
                </button>
              )}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <select
                aria-label={t("personal_info_modal_021", "Ngày sinh")}
                value={dobParts.day}
                onChange={(e) => handleDobPartChange("day", e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 font-medium text-gray-800 cursor-pointer"
              >
                <option value="">{t("personal_info_modal_023", "Ngày")}</option>
                {dayOptions.map((d) => (
                  <option key={d} value={d}>
                    {t("personal_info_modal_023", "Ngày")} {parseInt(d, 10)}
                  </option>
                ))}
              </select>

              <select
                aria-label={t("personal_info_modal_024", "Tháng sinh")}
                value={dobParts.month}
                onChange={(e) => handleDobPartChange("month", e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 font-medium text-gray-800 cursor-pointer"
              >
                <option value="">{t("personal_info_modal_025", "Tháng")}</option>
                {monthOptions.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>

              <select
                aria-label={t("personal_info_modal_026", "Năm sinh")}
                value={dobParts.year}
                onChange={(e) => handleDobPartChange("year", e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 font-medium text-gray-800 cursor-pointer"
              >
                <option value="">{t("personal_info_modal_027", "Năm")}</option>
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
            {dobError && (
              <p className="mt-1 text-xs font-semibold text-red-500">{dobError}</p>
            )}
          </div>

          <div>
            <label className="text-gray-700 font-bold block mb-1">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 text-gray-600"
              placeholder={t("personal_info_modal_028", "Email tài khoản của bạn")}
            />
          </div>

          <div>
            <label className="text-gray-700 font-bold block mb-1">{t("personal_info_modal_029", "Địa chỉ")}</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500"
              placeholder={t("personal_info_modal_030", "Nhập địa chỉ hiện tại")}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-colors cursor-pointer"
            >
              {t("personal_info_modal_031", "Hủy")}
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl shadow transition-colors cursor-pointer"
            >
              {t("personal_info_modal_032", "Lưu thay đổi")}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
