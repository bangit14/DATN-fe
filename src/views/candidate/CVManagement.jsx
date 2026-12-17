import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import cvService from "services/cvService";
import CandidateAccountSidebar from "components/Sidebar/CandidateAccountSidebar";
import EmptyState from "components/common/EmptyState";
import ConfirmModal from "components/Modals/ConfirmModal";
import { getErrorMessage } from "utils/errorHandler";
import { safeUrl } from "utils/safeUrl";

export default function CVManagement() {
  const { t } = useTranslation();
  const [cvs, setCvs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [coverLetter, setCoverLetter] = useState(
    localStorage.getItem("candidate_cover_letter") ||
    t("cvmanagement_001", "Kính gửi nhà tuyển dụng, tôi là sinh viên chuyên ngành Công nghệ Thông tin tại PTIT. Với nền tảng kiến thức vững chắc và tinh thần học hỏi cao, tôi rất mong muốn được thử sức và đóng góp cho quý công ty...")
  );
  const [isEditingCoverLetter, setIsEditingCoverLetter] = useState(false);

  const [editModal, setEditModal] = useState({
    isOpen: false,
    id: null,
    newName: ""
  });

  const [deleteConfirm, setDeleteConfirm] = useState({
    isOpen: false,
    id: null,
    name: ""
  });

  const loadCVs = async () => {
    try {
      setLoading(true);
      const data = await cvService.getMyCVs();
      if (Array.isArray(data)) {
        data.sort((a, b) => b.id - a.id);
        setCvs(data);
      } else {
        setCvs([]);
      }
    } catch (error) {
      toast.error(t("load_cv_failed", "Không thể tải danh sách CV"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCVs();
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      toast.warning(t("only_pdf_allowed", "Vui lòng chỉ tải lên tệp định dạng PDF"));
      return;
    }

    setUploading(true);
    try {
      await cvService.uploadCV(file);
      toast.success(t("upload_cv_success", "Tải lên CV thành công!"));
      await loadCVs();
    } catch (error) {
      toast.error(t("upload_cv_failed", "Tải lên CV thất bại"));
    } finally {
      setUploading(false);
      e.target.value = null;
    }
  };

  const handleSetDefault = async (cvId) => {
    try {
      await cvService.setDefaultCV(cvId);
      toast.success(t("set_default_cv_success", "Đã đặt làm CV mặc định để ứng tuyển"));
      await loadCVs();
    } catch (error) {
      toast.error(t("set_default_cv_failed", "Không thể thay đổi CV mặc định"));
    }
  };

  const handleUpdateNameSubmit = async () => {
    if (!editModal.newName.trim()) return;
    try {
      await cvService.updateCvName(editModal.id, editModal.newName);
      toast.success(t("rename_cv_success", "Đã đổi tên CV thành công!"));
      setEditModal({ isOpen: false, id: null, newName: "" });
      await loadCVs();
    } catch (error) {
      toast.error(t("rename_cv_failed", "Đổi tên CV thất bại"));
    }
  };

  const handleDeleteCV = async () => {
    if (!deleteConfirm.id) return;
    try {
      await cvService.deleteCV(deleteConfirm.id);
      toast.success(t("delete_cv_success", "Đã xóa bản CV thành công!"));
      setDeleteConfirm({ isOpen: false, id: null, name: "" });
      await loadCVs();
    } catch (error) {
      // Close the confirm dialog first: a corner toast behind it is easy to miss.
      setDeleteConfirm({ isOpen: false, id: null, name: "" });
      Swal.fire({
        icon: "warning",
        title: t("delete_cv_failed", "Xóa CV thất bại"),
        text: getErrorMessage(error, t, "delete_cv_failed"),
        confirmButtonColor: "#00873d",
        confirmButtonText: t("close", "Đóng"),
      });
    }
  };

  const handleSaveCoverLetter = () => {
    localStorage.setItem("candidate_cover_letter", coverLetter);
    setIsEditingCoverLetter(false);
    toast.success(t("save_cover_letter_success", "Đã lưu thư giới thiệu!"));
  };

  return (
    <div className="bg-slate-50 min-h-screen pt-20 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Sidebar */}
          <div className="lg:col-span-4 xl:col-span-3">
            <CandidateAccountSidebar />
          </div>

          {/* Right Main Content */}
          <main className="lg:col-span-8 xl:col-span-9 space-y-6">
            
            {/* Top Tip Banner */}
            <div className="bg-gradient-to-r from-emerald-700 to-teal-800 text-white rounded-2xl p-6 shadow-sm flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-lg flex-shrink-0">
                <i className="fas fa-lightbulb text-amber-300"></i>
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold">{t("cv_tip_title", "Mẹo tối ưu hồ sơ tìm việc")}</h3>
                <p className="text-xs text-emerald-100 leading-relaxed">
                  {t("cv_tip_desc", "CV được đặt làm Mặc định sẽ được hệ thống Matching AI ưu tiên đối khớp kỹ năng với các tin tuyển dụng phù hợp và được gửi trực tiếp khi bạn ứng tuyển nhanh.")}
                </p>
              </div>
            </div>

            {/* CV Upload & Management Card */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    {t("your_attached_cv", "Hồ sơ đính kèm (CV của bạn)")}
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {t("pdf_supported_hint", "Hỗ trợ định dạng .pdf (Dung lượng tối đa 10MB)")}
                  </p>
                </div>

                <label
                  className={`cursor-pointer bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-sm hover:shadow transition-all flex items-center gap-2 ${
                    uploading ? "opacity-60 cursor-not-allowed" : ""
                  }`}
                >
                  <i className={uploading ? "fas fa-spinner fa-spin" : "fas fa-cloud-upload-alt"}></i>
                  <span>{uploading ? t("uploading", "Đang tải lên...") : t("upload_cv_btn", "Tải CV lên")}</span>
                  <input
                    type="file"
                    className="hidden"
                    accept=".pdf"
                    disabled={uploading}
                    onChange={handleFileUpload}
                  />
                </label>
              </div>

              {/* CV List */}
              {loading ? (
                <div className="py-12 text-center text-gray-400">
                  <i className="fas fa-circle-notch fa-spin text-2xl text-emerald-600 mb-2"></i>
                  <p className="text-xs">{t("loading_cv_list", "Đang tải danh sách CV...")}</p>
                </div>
              ) : cvs.length > 0 ? (
                <div className="space-y-4">
                  {cvs.map((cv) => (
                    <div 
                      key={cv.id} 
                      className={`p-5 rounded-xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                        cv.default || cv.isDefault ? "bg-emerald-50/40 border-emerald-300 shadow-sm" : "bg-gray-50/70 border-gray-200"
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-red-500 text-xl shadow-sm flex-shrink-0">
                          <i className="fas fa-file-pdf"></i>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold text-gray-900 line-clamp-1">
                              {cv.cvName || cv.name || t("cvmanagement_002", "Bản CV đính kèm")}
                            </h4>
                            {(cv.default || cv.isDefault) && (
                              <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                                {t("default_badge", "Mặc định")}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {t("last_updated_date", "Cập nhật lúc: {{date}}", { date: cv.updatedAt || cv.createdAt ? new Date(cv.updatedAt || cv.createdAt).toLocaleDateString("vi-VN") : t("recently", "Gần đây") })}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto justify-end">
                        {/* a CV made in the builder has its PDF in pdfUrl, an uploaded one in cvUrl */}
                        {(cv.pdfUrl || cv.cvUrl) && (
                          <a
                            href={safeUrl(cv.pdfUrl || cv.cvUrl)}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 text-xs font-semibold text-gray-600 hover:text-emerald-600 hover:bg-white rounded-lg transition-colors"
                            title={t("view_cv", "Xem CV")}
                          >
                            <i className="fas fa-eye text-sm"></i>
                          </a>
                        )}

                        {cv.templateKey && (
                          <Link
                            to={`/candidate/cv-builder?template=${cv.templateKey}&cvId=${cv.id}`}
                            className="text-xs font-semibold text-emerald-600 bg-white hover:bg-emerald-600 hover:text-white px-3 py-1.5 rounded-lg border border-emerald-300 transition-colors flex items-center gap-1.5"
                          >
                            <i className="fas fa-edit"></i>
                            {t("edit_btn", "Chỉnh sửa")}
                          </Link>
                        )}

                        <button
                          type="button"
                          onClick={() => setEditModal({ isOpen: true, id: cv.id, newName: cv.cvName || cv.name || "" })}
                          className="p-2 text-xs font-semibold text-gray-600 hover:text-emerald-600 hover:bg-white rounded-lg transition-colors cursor-pointer"
                          title={t("rename_cv", "Đổi tên")}
                        >
                          <i className="fas fa-pen text-xs"></i>
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteConfirm({ isOpen: true, id: cv.id, name: cv.cvName || cv.name || t("cvmanagement_003", "bản CV này") })}
                          className="p-2 text-xs font-semibold text-gray-400 hover:text-red-600 hover:bg-white rounded-lg transition-colors cursor-pointer"
                          title={t("delete_cv", "Xóa CV")}
                        >
                          <i className="fas fa-trash-alt text-xs"></i>
                        </button>

                        {!(cv.default || cv.isDefault) && (
                          <button
                            type="button"
                            onClick={() => handleSetDefault(cv.id)}
                            className="text-xs font-semibold text-emerald-600 bg-white hover:bg-emerald-600 hover:text-white px-3 py-1.5 rounded-lg border border-emerald-300 transition-colors whitespace-nowrap cursor-pointer"
                          >
                            {t("set_as_default_btn", "Đặt mặc định")}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon="fas fa-file-upload"
                  title={t("no_cv_uploaded_title", "Chưa có bản CV nào được tải lên")}
                  description={t("no_cv_uploaded_desc", "Hãy tải lên bản CV mới nhất định dạng PDF để bắt đầu ứng tuyển các vị trí hấp dẫn.")}
                />
              )}

            </div>

            {/* Cover Letter Section */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <i className="fas fa-envelope-open-text text-emerald-600"></i>
                  {t("cover_letter_title", "Thư giới thiệu / Thư xin việc (Cover Letter)")}
                </h3>
                <button
                  type="button"
                  onClick={isEditingCoverLetter ? handleSaveCoverLetter : () => setIsEditingCoverLetter(true)}
                  className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 cursor-pointer"
                >
                  {isEditingCoverLetter ? t("save_changes", "Lưu thay đổi") : t("edit_btn", "Chỉnh sửa")}
                </button>
              </div>

              {isEditingCoverLetter ? (
                <textarea
                  rows="4"
                  className="w-full p-4 text-xs sm:text-sm text-gray-800 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none leading-relaxed transition-all"
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                />
              ) : (
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100 italic">
                  "{coverLetter}"
                </p>
              )}
            </div>

          </main>

        </div>
      </div>

      {/* Edit CV Name Modal */}
      {editModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setEditModal({ isOpen: false, id: null, newName: "" })}></div>
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 relative z-10 space-y-4">
            <h3 className="text-base font-bold text-gray-900">{t("rename_cv_title", "Đổi tên bản CV")}</h3>
            <input
              type="text"
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 focus:bg-white focus:border-emerald-500 outline-none"
              value={editModal.newName}
              onChange={(e) => setEditModal({ ...editModal, newName: e.target.value })}
              placeholder={t("enter_new_cv_name", "Nhập tên mới...")}
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditModal({ isOpen: false, id: null, newName: "" })}
                className="px-4 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-100 rounded-xl cursor-pointer"
              >
                {t("cancel_btn", "Hủy")}
              </button>
              <button
                type="button"
                onClick={handleUpdateNameSubmit}
                className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow cursor-pointer"
              >
                {t("save_btn", "Lưu")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        title={t("confirm_delete_cv_title", "Xác nhận xóa CV")}
        message={t("confirm_delete_cv_msg", "Bạn có chắc chắn muốn xóa {{name}} không? Thao tác này không thể hoàn tác.", { name: deleteConfirm.name })}
        confirmText={t("delete_btn", "Xóa")}
        cancelText={t("cancel_btn", "Hủy")}
        onConfirm={handleDeleteCV}
        onClose={() => setDeleteConfirm({ isOpen: false, id: null, name: "" })}
      />

    </div>
  );
}
