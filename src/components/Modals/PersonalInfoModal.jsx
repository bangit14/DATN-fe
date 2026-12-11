import React, { useState, useEffect, useRef } from "react";

export default function PersonalInfoModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  currentAvatarUrl
}) {
  const [formData, setFormData] = useState({
    fullName: "",
    headline: "",
    phone: "",
    email: "",
    dob: "",
    gender: "",
    address: ""
  });
  const [selectedAvatar, setSelectedAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const avatarInputRef = useRef(null);

  useEffect(() => {
    if (isOpen && initialData) {
      setFormData({
        fullName: initialData.fullName || "",
        headline: initialData.headline || "",
        phone: initialData.phone || "",
        email: initialData.email || "",
        dob: initialData.dateOfBirth || initialData.dob || "",
        gender: initialData.gender || "",
        address: initialData.address || ""
      });
      setSelectedAvatar(null);
      setAvatarPreview("");
      if (avatarInputRef.current) {
        avatarInputRef.current.value = "";
      }
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData, selectedAvatar);
  };

  const handleAvatarSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      window.alert("Vui lòng chọn tệp hình ảnh hợp lệ.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      window.alert("Ảnh đại diện không được vượt quá 5MB.");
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
            <span>Thông tin cá nhân</span>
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
                  alt="Ảnh đại diện"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center">
                  {(formData.fullName || "U").charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-extrabold text-gray-900">Ảnh đại diện</p>
              <p className="mt-1 text-[11px] text-gray-500">JPG, PNG hoặc WEBP · tối đa 5MB</p>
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
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-extrabold text-white transition-colors hover:bg-emerald-700"
                >
                  <i className="fas fa-camera mr-1" />
                  {selectedAvatar ? "Chọn ảnh khác" : "Cập nhật ảnh"}
                </button>
                {selectedAvatar && (
                  <button
                    type="button"
                    onClick={handleCancelAvatarChange}
                    className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-[11px] font-bold text-gray-600 transition-colors hover:bg-gray-50"
                  >
                    Hủy ảnh mới
                  </button>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="text-gray-700 font-bold block mb-1">Họ và Tên *</label>
            <input
              type="text"
              required
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 font-semibold text-gray-800"
              placeholder="Nhập họ và tên"
            />
          </div>

          <div>
            <label className="text-gray-700 font-bold block mb-1">Chức danh / Headline *</label>
            <input
              type="text"
              required
              value={formData.headline}
              onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 font-semibold text-gray-800"
              placeholder="VD: Kế toán viên, Nhân viên kinh doanh"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-gray-700 font-bold block mb-1">Số điện thoại</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500"
                placeholder="Nhập số điện thoại"
              />
            </div>
            <div>
              <label className="text-gray-700 font-bold block mb-1">Ngày sinh</label>
              <input
                type="date"
                value={formData.dob}
                onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-gray-700 font-bold block mb-1">Giới tính</label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500"
              >
                <option value="">Chọn giới tính</option>
                <option value="MALE">Nam</option>
                <option value="FEMALE">Nữ</option>
                <option value="OTHER">Khác</option>
              </select>
            </div>

            <div>
              <label className="text-gray-700 font-bold block mb-1">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 text-gray-600"
                placeholder="Email tài khoản của bạn"
              />
            </div>
          </div>

          <div>
            <label className="text-gray-700 font-bold block mb-1">Địa chỉ</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500"
              placeholder="Nhập địa chỉ hiện tại"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-colors cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl shadow transition-colors cursor-pointer"
            >
              Lưu thay đổi
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
