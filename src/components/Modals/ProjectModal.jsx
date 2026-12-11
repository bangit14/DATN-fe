import React, { useEffect, useState } from "react";

const EMPTY_PROJECT = {
  projectName: "",
  role: "",
  projectUrl: "",
  description: "",
  startDate: "",
  endDate: ""
};

export default function ProjectModal({ isOpen, onClose, onSubmit, initialData }) {
  const [formData, setFormData] = useState(EMPTY_PROJECT);

  useEffect(() => {
    if (isOpen) {
      setFormData(initialData ? {
        projectName: initialData.projectName || initialData.name || "",
        role: initialData.role || "",
        projectUrl: initialData.projectUrl || initialData.link || "",
        description: initialData.description || initialData.desc || "",
        startDate: initialData.startDate || "",
        endDate: initialData.endDate || ""
      } : EMPTY_PROJECT);
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(formData);
  };

  const updateField = (field, value) => {
    setFormData((current) => ({ ...current, [field]: value }));
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-xs">
      <div className="my-4 max-h-[calc(100vh-2rem)] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-100 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/60 px-6 py-4">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-gray-900">
            <i className="fas fa-file-code text-emerald-600" />
            <span>{initialData ? "Chỉnh sửa dự án" : "Thêm dự án nổi bật"}</span>
          </h3>
          <button type="button" onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg text-lg text-gray-400 hover:bg-gray-200 hover:text-gray-700">
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6 text-xs">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label className="mb-1 block font-bold text-gray-700">Tên dự án *</label>
              <input
                type="text"
                required
                value={formData.projectName}
                onChange={(event) => updateField("projectName", event.target.value)}
                placeholder="Ví dụ: Job Portal PTIT"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 font-semibold text-gray-800 outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-gray-700">Vai trò của bạn *</label>
              <input
                type="text"
                required
                value={formData.role}
                onChange={(event) => updateField("role", event.target.value)}
                placeholder="Ví dụ: Trưởng nhóm sự kiện"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 font-semibold text-gray-800 outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label className="mb-1 block font-bold text-gray-700">Ngày bắt đầu</label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(event) => updateField("startDate", event.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-gray-800 outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-gray-700">Ngày kết thúc</label>
              <input
                type="date"
                value={formData.endDate}
                min={formData.startDate || undefined}
                onChange={(event) => updateField("endDate", event.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-gray-800 outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-bold text-gray-700">Link dự án / Github</label>
            <input
              type="url"
              value={formData.projectUrl}
              onChange={(event) => updateField("projectUrl", event.target.value)}
              placeholder="https://github.com/ten-cua-ban/du-an"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-gray-800 outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block font-bold text-gray-700">Mô tả chi tiết & công nghệ sử dụng *</label>
            <textarea
              rows={5}
              required
              value={formData.description}
              onChange={(event) => updateField("description", event.target.value)}
              placeholder="Mô tả các tính năng chính, kiến trúc hệ thống, vai trò của bạn và công nghệ đã dùng..."
              className="w-full resize-y rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-gray-800 outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-gray-100 pt-4">
            <button type="button" onClick={onClose} className="rounded-xl bg-gray-100 px-4 py-2 font-bold text-gray-700 hover:bg-gray-200">
              Hủy
            </button>
            <button type="submit" className="rounded-xl bg-emerald-600 px-5 py-2 font-extrabold text-white shadow hover:bg-emerald-700">
              Lưu dự án
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
