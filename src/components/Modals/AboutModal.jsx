import { useTranslation } from "react-i18next";
import React, { useEffect, useState } from "react";

export default function AboutModal({ isOpen, onClose, onSubmit, initialData }) {
  const { t } = useTranslation();
  const [bio, setBio] = useState("");

  useEffect(() => {
    if (isOpen) {
      setBio(initialData?.bio || initialData?.summary || "");
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({ bio: bio.trim() });
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-xs">
      <div className="my-4 max-h-[calc(100vh-2rem)] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-100 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/60 px-6 py-4">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-gray-900">
            <i className="fas fa-user-edit text-emerald-600" />
            <span>{t("about_modal_001", "Giới thiệu bản thân")}</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-lg text-gray-400 transition-colors hover:bg-gray-200 hover:text-gray-700"
            aria-label={t("about_modal_002", "Đóng")}
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 px-4 py-3 text-sm text-gray-700">
            <i className="fas fa-lightbulb mr-2 text-emerald-600" />
            {t("about_modal_003", "Viết ngắn gọn về chuyên môn, mục tiêu nghề nghiệp và điểm mạnh của bạn.")}
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold uppercase text-gray-700">
              {t("about_modal_001", "Giới thiệu bản thân")}
            </label>
            <textarea
              rows={8}
              maxLength={2500}
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              placeholder={t("about_modal_004", "Ví dụ: Tôi có 2 năm làm kế toán tổng hợp, thành thạo MISA và Excel, muốn phát triển lên kế toán trưởng...")}
              className="w-full resize-y rounded-xl border border-gray-200 bg-gray-50 px-3 py-3 text-sm text-gray-800 outline-none transition-colors placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white"
            />
            <p className="mt-1 text-right text-xs text-gray-400">{bio.length}{t("about_modal_005", "/2500 ký tự")}</p>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-gray-100 px-4 py-2 font-bold text-gray-700 transition-colors hover:bg-gray-200"
            >
              {t("about_modal_006", "Hủy")}
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-600 px-5 py-2 font-extrabold text-white shadow transition-colors hover:bg-emerald-700"
            >
              {t("about_modal_007", "Lưu")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
