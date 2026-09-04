import React, { useState, useEffect } from "react";

export default function LanguageModal({ isOpen, onClose, onSubmit, initialData }) {
  const [formData, setFormData] = useState({
    name: "Tiếng Anh",
    level: "Sơ cấp"
  });

  useEffect(() => {
    if (isOpen && initialData) {
      setFormData({
        name: initialData.name || "Tiếng Anh",
        level: initialData.level || "Sơ cấp"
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
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-gray-100 animate-fadeIn">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/60">
          <h3 className="text-base font-extrabold text-gray-900 flex items-center gap-2">
            <i className="fas fa-globe text-red-600"></i>
            <span>Ngoại ngữ</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-gray-200 text-gray-400 hover:text-gray-700 text-lg flex items-center justify-center cursor-pointer"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-3.5 text-xs">
          <div>
            <label className="text-gray-700 font-bold block mb-1">Tên ngôn ngữ *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-red-500 font-semibold text-gray-800"
              placeholder="Tiếng Anh, Tiếng Nhật, Tiếng Hàn..."
            />
          </div>

          <div>
            <label className="text-gray-700 font-bold block mb-1">Trình độ *</label>
            <select
              value={formData.level}
              onChange={(e) => setFormData({ ...formData, level: e.target.value })}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-red-500 font-semibold text-gray-800"
            >
              <option value="Sơ cấp">Sơ cấp (Basic)</option>
              <option value="Trung cấp">Trung cấp (Intermediate)</option>
              <option value="Nâng cao">Nâng cao (Advanced)</option>
              <option value="Thành thạo">Thành thạo (Fluent / Native)</option>
            </select>
          </div>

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
              Lưu ngoại ngữ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
