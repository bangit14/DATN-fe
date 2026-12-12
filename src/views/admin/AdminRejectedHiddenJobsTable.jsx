import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import jobService from "services/jobService";
import AdminPostViewModal from "components/Modals/AdminPostViewModal";
import AdminPagination from "components/common/AdminPagination";
import SortableTh from "components/common/SortableTh";

function formatDate(iso) {
  if (!iso) return "-";
  try {
    return new Date(iso).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  } catch {
    return "-";
  }
}

export default function AdminRejectedHiddenJobsTable() {
  const { t } = useTranslation();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortDir, setSortDir] = useState("desc");

  const [selectedPost, setSelectedPost] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    fetchData(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize, debouncedSearch, statusFilter, sortBy, sortDir]);

  const fetchData = async (targetPage = page) => {
    try {
      setLoading(true);
      const statusList = statusFilter ? [statusFilter] : ["HIDDEN", "REJECTED"];

      const data = await jobService.filterJobs({
        pageIndex: targetPage,
        pageSize,
        keyword: debouncedSearch.trim() || null,
        sortBy,
        sortDirection: sortDir.toUpperCase(),
        postFieldFilter: [[{ field: "status", op: "IN", value: statusList.join(",") }]],
      });

      const list = Array.isArray(data) ? data : data?.list || data?.content || [];
      const total = data?.total ?? data?.totalElements ?? list.length;
      const pages = Math.max(1, data?.totalPages || Math.ceil(total / pageSize) || 1);

      setPosts(list);
      setTotalItems(total);
      setTotalPages(pages);
    } catch {
      toast.error(t("fetch_error", "Lỗi khi tải danh sách bài lưu trữ"));
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (field) => {
    setPage(1);
    if (sortBy === field) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortDir(field === "createdAt" ? "desc" : "asc");
    }
  };

  const onViewDetail = async (summaryPost) => {
    try {
      const fullPostData = await jobService.getAdminJobDetail(summaryPost.id);
      setSelectedPost(fullPostData);
      setIsModalOpen(true);
    } catch {
      toast.error(t("fetch_detail_error", "Không thể tải chi tiết"));
    }
  };

  const onRestoreHiddenPost = async (post) => {
    const result = await Swal.fire({
      title: t("admin_rejected_hidden_jobs_table_001", "Khôi phục tin tuyển dụng?"),
      text: t("admin_rejected_hidden_jobs_table_002", "Tin \"{{v0}}\" sẽ được chuyển sang trạng thái đang hiển thị.", { v0: post.title }),
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#059669",
      confirmButtonText: t("admin_rejected_hidden_jobs_table_003", "Khôi phục"),
      cancelButtonText: t("admin_rejected_hidden_jobs_table_004", "Hủy"),
    });

    if (result.isConfirmed) {
      try {
        await jobService.hidePost(post.id);
        toast.success(t("admin_rejected_hidden_jobs_table_005", "Đã khôi phục hiển thị tin tuyển dụng"));
        fetchData(page);
      } catch {
        toast.error(t("admin_rejected_hidden_jobs_table_006", "Không thể khôi phục tin"));
      }
    }
  };

  const renderStatus = (status) => {
    if (status === "REJECTED") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
          <i className="fas fa-times-circle text-[11px] text-red-500" />
          {t("admin_rejected_hidden_jobs_table_007", "Bị từ chối")}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
        <i className="fas fa-eye-slash text-[11px] text-slate-400" />
        {t("admin_rejected_hidden_jobs_table_008", "Đã ẩn")}
      </span>
    );
  };

  const hasActiveFilters = Boolean(searchInput || statusFilter);

  return (
    <>
      <div className="relative mb-6 flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm break-words">
        {/* Compact Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-white px-5 py-3.5">
          <div className="flex flex-1 flex-wrap items-center gap-2.5 min-w-[260px]">
            <div className="relative w-full sm:w-64">
              <i className="fas fa-search pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={t("admin_rejected_hidden_jobs_table_009", "Tìm tin ẩn / từ chối...")}
                className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-7 text-xs font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <i className="fas fa-times text-xs" />
                </button>
              )}
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="h-9 cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
            >
              <option value="">{t("hidden_and_rejected", "Ẩn & Từ chối")}</option>
              <option value="HIDDEN">{t("admin_rejected_hidden_jobs_table_008", "Đã ẩn")}</option>
              <option value="REJECTED">{t("admin_rejected_hidden_jobs_table_007", "Bị từ chối")}</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setDebouncedSearch("");
                  setStatusFilter("");
                  setSortBy("createdAt");
                  setSortDir("desc");
                  setPage(1);
                }}
                className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                title={t("admin_rejected_hidden_jobs_table_010", "Đặt lại bộ lọc")}
              >
                <i className="fas fa-rotate-left text-[10px]" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => fetchData(page)}
            disabled={loading}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 transition hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700"
          >
            <i className={`fas fa-sync-alt text-[11px] ${loading ? "fa-spin text-emerald-600" : ""}`} />
            <span>{t("admin_rejected_hidden_jobs_table_011", "Làm mới")}</span>
          </button>
        </div>

        {/* Table */}
        <div className="block w-full overflow-x-auto">
          <table className="w-full border-collapse bg-transparent text-left">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/90">
                <SortableTh label={t("job_info", "Tin tuyển dụng")} field="title" sortBy={sortBy} sortDir={sortDir} onSort={handleSort} />
                <SortableTh label={t("admin_rejected_hidden_jobs_table_012", "Vị trí")} field="position" sortBy={sortBy} sortDir={sortDir} onSort={handleSort} />
                <SortableTh label={t("admin_rejected_hidden_jobs_table_013", "Hình thức")} field="workMode" sortBy={sortBy} sortDir={sortDir} onSort={handleSort} />
                <SortableTh label={t("status", "Trạng thái")} field="status" sortBy={sortBy} sortDir={sortDir} onSort={handleSort} />
                <SortableTh label={t("admin_rejected_hidden_jobs_table_014", "Ngày tạo")} field="createdAt" sortBy={sortBy} sortDir={sortDir} onSort={handleSort} />
                <th className="px-5 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-slate-500">
                  {t("action", "Hành động")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center text-slate-400">
                    <i className="fas fa-circle-notch fa-spin mb-2 text-2xl text-emerald-600" />
                    <p className="text-xs font-medium">{t("admin_rejected_hidden_jobs_table_015", "Đang tải danh sách lưu trữ...")}</p>
                  </td>
                </tr>
              ) : posts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center text-slate-400">
                    <i className="fas fa-box-open mb-2 text-2xl text-slate-300" />
                    <p className="text-xs font-medium">{t("admin_rejected_hidden_jobs_table_016", "Không có bài viết nào bị từ chối hoặc ẩn")}</p>
                  </td>
                </tr>
              ) : (
                posts.map((post) => (
                  <tr key={post.id} className="transition-colors hover:bg-emerald-50/30">
                    <td className="px-5 py-3.5">
                      <div className="min-w-[220px] max-w-xs">
                        <div className="truncate text-xs font-extrabold text-slate-900" title={post.title}>
                          {post.title}
                        </div>
                        <div className="mt-0.5 truncate text-xs font-medium text-slate-500">
                          {post.companyName || t("admin_rejected_hidden_jobs_table_017", "Doanh nghiệp")}
                          {post.location ? ` • ${post.location}` : ""}
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-3.5 text-xs font-semibold text-slate-700 whitespace-nowrap">
                      {post.position || "-"}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                        {post.workMode || "-"}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">{renderStatus(post.status)}</td>

                    <td className="px-5 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                      {formatDate(post.createdAt)}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onViewDetail(post)}
                          className="inline-flex h-8 items-center gap-1 rounded-xl bg-blue-50 px-3 text-xs font-bold text-blue-600 transition hover:bg-blue-100 hover:text-blue-700"
                        >
                          <i className="fas fa-eye text-[11px]" />
                          <span>{t("view", "Xem")}</span>
                        </button>
                        {post.status === "HIDDEN" && (
                          <button
                            type="button"
                            onClick={() => onRestoreHiddenPost(post)}
                            title={t("admin_rejected_hidden_jobs_table_018", "Khôi phục hiển thị")}
                            className="inline-flex h-8 items-center gap-1 rounded-xl bg-emerald-50 px-3 text-xs font-bold text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
                          >
                            <i className="fas fa-rotate-left text-[11px]" />
                            <span>{t("admin_rejected_hidden_jobs_table_019", "Hiện lại")}</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <AdminPagination
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          visibleCount={posts.length}
          pageSize={pageSize}
          onPageChange={(nextPage) => setPage(nextPage)}
          onPageSizeChange={(newSize) => {
            setPageSize(newSize);
            setPage(1);
          }}
        />
      </div>

      <AdminPostViewModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        post={selectedPost}
      />
    </>
  );
}
