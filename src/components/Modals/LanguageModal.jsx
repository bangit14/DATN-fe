import React, { useEffect, useState } from "react";

const EMPTY_LANGUAGE = { name: "", level: "" };

export default function LanguageModal({ isOpen, onClose, onSubmit, initialData }) {
  const [formData, setFormData] = useState(EMPTY_LANGUAGE);

  useEffect(() => {
    if (isOpen) {
      setFormData({
        name: initialData?.name || "",
        level: initialData?.level || ""
      });
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({
      name: formData.name.trim(),
      level: formData.level
    });
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-xs">
      <div className="my-4 max-h-[calc(100vh-2rem)] w-full max-w-md overflow-y-auto rounded-2xl border border-gray-100 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/60 px-6 py-4">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-gray-900">
            <i className="fas fa-globe text-emerald-600" />
            <span>Ngoại ngữ</span>
          </h3>
          <button type="button" onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg text-lg text-gray-400 hover:bg-gray-200 hover:text-gray-700">
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6 text-xs">
          <div>
            <label className="mb-1 block font-bold text-gray-700">Tên ngôn ngữ *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(event) => setFormData({ ...formData, name: event.target.value })}
              placeholder="Ví dụ: Tiếng Anh, Tiếng Nhật"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 font-semibold text-gray-800 outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block font-bold text-gray-700">Trình độ *</label>
            <select
              required
              value={formData.level}
              onChange={(event) => setFormData({ ...formData, level: event.target.value })}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 font-semibold text-gray-800 outline-none focus:border-emerald-500 focus:bg-white"
            >
              <option value="">Chọn trình độ</option>
              <option value="Sơ cấp">Sơ cấp (Basic)</option>
              <option value="Trung cấp">Trung cấp (Intermediate)</option>
              <option value="Nâng cao">Nâng cao (Advanced)</option>
              <option value="Thành thạo">Thành thạo (Fluent / Native)</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-gray-100 pt-4">
            <button type="button" onClick={onClose} className="rounded-xl bg-gray-100 px-4 py-2 font-bold text-gray-700 hover:bg-gray-200">
              Hủy
            </button>
            <button type="submit" className="rounded-xl bg-emerald-600 px-5 py-2 font-extrabold text-white shadow hover:bg-emerald-700">
              Lưu ngoại ngữ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
