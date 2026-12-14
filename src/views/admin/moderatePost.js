import Swal from "sweetalert2";
import { toast } from "react-toastify";
import jobService from "services/jobService";
import { getErrorMessage } from "utils/errorHandler";

// Admin moderation: take a post down with a reason (the employer cannot show it again) or put it back.
// Each returns true when the post changed, so the caller can reload its list.

export async function removePostWithReason(post, t) {
  const { isConfirmed, value: reason } = await Swal.fire({
    title: t("admin_remove_post_title", "Gỡ tin tuyển dụng?"),
    text: t("admin_remove_post_text", "Tin \"{{v0}}\" sẽ bị gỡ khỏi trang. Nhà tuyển dụng thấy lý do và không tự hiện lại được.", { v0: post.title }),
    input: "textarea",
    inputLabel: t("admin_remove_post_reason", "Lý do gỡ tin"),
    inputPlaceholder: t("admin_remove_post_reason_ph", "VD: Nội dung sai sự thật, thu phí ứng viên..."),
    inputAttributes: { maxlength: "1000", "aria-label": t("admin_remove_post_reason", "Lý do gỡ tin") },
    inputValidator: (v) => (!v?.trim() ? t("admin_remove_post_reason_required", "Vui lòng nhập lý do gỡ tin") : undefined),
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    confirmButtonText: t("admin_remove_post", "Gỡ tin"),
    cancelButtonText: t("cancel", "Hủy"),
  });
  if (!isConfirmed) return false;
  try {
    await jobService.removePost(post.id, reason.trim());
    toast.success(t("admin_remove_post_done", "Đã gỡ tin tuyển dụng"));
    return true;
  } catch (error) {
    toast.error(getErrorMessage(error, t, "admin_remove_post_error"));
    return false;
  }
}

export async function restorePost(post, t) {
  const { isConfirmed } = await Swal.fire({
    title: t("admin_rejected_hidden_jobs_table_001", "Khôi phục tin tuyển dụng?"),
    text: t("admin_rejected_hidden_jobs_table_002", "Tin \"{{v0}}\" sẽ được chuyển sang trạng thái đang hiển thị.", { v0: post.title }),
    icon: "question",
    showCancelButton: true,
    confirmButtonColor: "#059669",
    confirmButtonText: t("admin_rejected_hidden_jobs_table_003", "Khôi phục"),
    cancelButtonText: t("cancel", "Hủy"),
  });
  if (!isConfirmed) return false;
  try {
    await jobService.restorePost(post.id);
    toast.success(t("admin_rejected_hidden_jobs_table_005", "Đã khôi phục hiển thị tin tuyển dụng"));
    return true;
  } catch (error) {
    toast.error(getErrorMessage(error, t, "admin_rejected_hidden_jobs_table_006"));
    return false;
  }
}
