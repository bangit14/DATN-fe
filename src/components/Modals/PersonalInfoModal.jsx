import React, { useState, useEffect } from "react";

export default function PersonalInfoModal({ isOpen, onClose, onSubmit, initialData }) {
  const [formData, setFormData] = useState({
    fullName: "",
    headline: "",
    phone: "",
    email: "",
    dob: "",
    gender: "MALE",
    address: ""
  });

  useEffect(() => {
    if (isOpen && initialData) {
      setFormData({
        fullName: initialData.fullName || "",
        headline: initialData.headline || "",
        phone: initialData.phone || "",
        email: initialData.email || "",
        dob: initialData.dateOfBirth || initialData.dob || "",
        gender: initialData.gender || "MALE",
        address: initialData.address || ""
      });
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-gray-100 animate-fadeIn">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/60">
          <h3 className="text-base font-extrabold text-gray-900 flex items-center gap-2">
            <i className="fas fa-user-edit text-red-600"></i>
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
          <div>
            <label className="text-gray-700 font-bold block mb-1">Họ và Tên *</label>
            <input
              type="text"
              required
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-red-500 font-semibold text-gray-800"
              placeholder="Nguyễn Duy Đăng Bảng"
            />
          </div>

          <div>
            <label className="text-gray-700 font-bold block mb-1">Chức danh / Headline *</label>
            <input
              type="text"
              required
              value={formData.headline}
              onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-red-500 font-semibold text-gray-800"
              placeholder="Fresher Java"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-gray-700 font-bold block mb-1">Số điện thoại</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-red-500"
                placeholder="0974684656"
              />
            </div>
            <div>
              <label className="text-gray-700 font-bold block mb-1">Ngày sinh</label>
              <input
                type="text"
                value={formData.dob}
                onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-red-500"
                placeholder="14/12/2004"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-gray-700 font-bold block mb-1">Giới tính</label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-red-500"
              >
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
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-red-500 text-gray-600"
                placeholder="candyeukoi10@gmail.com"
              />
            </div>
          </div>

          <div>
            <label className="text-gray-700 font-bold block mb-1">Địa chỉ</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-red-500"
              placeholder="Trần Phú, Nguyễn Trãi, Hà Đông, Hà Nội"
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
              className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-extrabold rounded-xl shadow transition-colors cursor-pointer"
            >
              Lưu thay đổi
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
