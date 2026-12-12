import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import apiClient from "services/apiClient";
import jobService from "services/jobService";
import AdminPostViewModal from "components/Modals/AdminPostViewModal";
import AdminPagination from "components/common/AdminPagination";
import SortableTh from "components/common/SortableTh";

const ALL_STATUSES = ["ACTIVE", "PENDING", "HIDDEN", "REJECTED"];

function formatSalary(post, t) {
  if (post.salary) return post.salary;
  if (post.salaryNegotiable) return t("negotiable", "Thỏa thuận");
  const min = post.minSalary != null ? Number(post.minSalary) : null;
  const max = post.maxSalary != null ? Number(post.maxSalary) : null;
  const currency = post.currency || "VND";
  const fmt = (val) => {
    if (currency === "VND" && val >= 1_000_000) {
      const m = val / 1_000_000;
      return `${Number.isInteger(m) ? m : m.toFixed(1)} tr`;
    }
    return val.toLocaleString("vi-VN");
  };
  if (min && max) return `${fmt(min)} - ${fmt(max)} ${currency === "VND" ? "" : currency}`.trim();
  if (min) return t("salary_from", "Từ {{v}}", { v: `${fmt(min)} ${currency === "VND" ? "" : currency}`.trim() });
  if (max) return t("salary_to", "Tới {{v}}", { v: `${fmt(max)} ${currency === "VND" ? "" : currency}`.trim() });
  return t("negotiable", "Thỏa thuận");
}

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

export default function AdminAllJobsTable() {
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
  const [workModeFilter, setWorkModeFilter] = useState("");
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
  }, [page, pageSize, debouncedSearch, statusFilter, workModeFilter, sortBy, sortDir]);

  const fetchData = async (targetPage = page) => {
    try {
      setLoading(true);
      const statusList = statusFilter ? [statusFilter] : ALL_STATUSES;
      const andFilters = [
        { field: "status", op: "IN", value: statusList.join(",") },
      ];
      if (workModeFilter) {
        andFilters.push({ field: "workMode", op: "EQUAL", value: workModeFilter });
      }

      const data = await jobService.filterJobs({
        pageIndex: targetPage,
        pageSize,
        keyword: debouncedSearch.trim() || null,
        sortBy,
        sortDirection: sortDir.toUpperCase(),
        postFieldFilter: [andFilters],
      });

      const list = Array.isArray(data) ? data : data?.list || data?.content || [];
      const total = data?.total ?? data?.totalElements ?? list.length;
      const pages = Math.max(1, data?.totalPages || Math.ceil(total / pageSize) || 1);

      setPosts(list);
      setTotalItems(total);
      setTotalPages(pages);
    } catch (error) {
      console.error(error);
      toast.error(t("fetch_error", "Không thể tải danh sách tin tuyển dụng"));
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
      setSortDir(field === "createdAt" || field === "expiredAt" ? "desc" : "asc");
    }
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setStatusFilter("");
    setWorkModeFilter("");
    setSortBy("createdAt");
    setSortDir("desc");
    setPage(1);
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

  const onToggleHidePost = async (post) => {
    const isHidden = post.status === "HIDDEN";
    const result = await Swal.fire({
      title: isHidden ? t("job_post_management_001", "Hiển thị lại tin?") : t("confirm_hide_title", "Xác nhận ẩn bài?"),
      text: isHidden
        ? t("job_post_management_002", "Tin tuyển dụng sẽ hiển thị lại với ứng viên.")
        : t("confirm_hide_text", "Bài viết sẽ không còn hiển thị với ứng viên."),
      icon: isHidden ? "question" : "warning",
      showCancelButton: true,
      confirmButtonColor: isHidden ? "#059669" : "#d33",
      confirmButtonText: isHidden ? t("job_post_management_003", "Hiện lại") : t("hide", "Ẩn ngay"),
      cancelButtonText: t("cancel", "Hủy"),
    });

    if (result.isConfirmed) {
      try {
        await jobService.hidePost(post.id);
        toast.success(isHidden ? t("job_post_management_004", "Đã khôi phục hiển thị bài viết") : t("success", "Đã ẩn bài viết"));
        fetchData(page);
      } catch {
        toast.error(t("error", "Có lỗi xảy ra"));
      }
    }
  };

  const onApprovePost = async (postId) => {
    try {
      await apiClient.patch("/jobs/approve", null, { params: { postId } });
      toast.success(t("job_post_management_005", "Đã phê duyệt tin tuyển dụng"));
      fetchData(page);
    } catch {
      toast.error(t("job_post_management_006", "Không thể phê duyệt bài viết"));
    }
  };

  const onRejectPost = async (postId) => {
    const result = await Swal.fire({
      title: t("job_post_management_007", "Từ chối tin tuyển dụng?"),
      text: t("job_post_management_008", "Tin sẽ được chuyển sang trạng thái bị từ chối."),
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: t("job_post_management_009", "Từ chối"),
      cancelButtonText: t("job_post_management_010", "Hủy"),
    });

    if (result.isConfirmed) {
      try {
        await apiClient.patch("/jobs/reject", null, { params: { postId } });
        toast.success(t("job_post_management_011", "Đã từ chối tin tuyển dụng"));
        fetchData(page);
      } catch {
        toast.error(t("job_post_management_012", "Không thể từ chối bài viết"));
      }
    }
  };

  const renderStatus = (status) => {
    switch (status) {
      case "ACTIVE":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {t("job_post_management_013", "Đang hiển thị")}
          </span>
        );
      case "PENDING":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            {t("job_post_management_014", "Chờ duyệt")}
          </span>
        );
      case "REJECTED":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
            {t("job_post_management_015", "Bị từ chối")}
          </span>
        );
      case "HIDDEN":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
            <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
            {t("job_post_management_016", "Đã ẩn")}
          </span>
        );
      default:
        return (
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
            {status}
          </span>
        );
    }
  };

  const renderWorkMode = (mode) => {
    switch (mode) {
      case "REMOTE":
        return (
          <span className="rounded-lg border border-purple-200/80 bg-purple-50 px-2.5 py-1 text-xs font-bold text-purple-700">
            Remote
          </span>
        );
      case "HYBRID":
        return (
          <span className="rounded-lg border border-emerald-200/80 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
            Hybrid
          </span>
        );
      case "ONSITE":
        return (
          <span className="rounded-lg border border-blue-200/80 bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
            Onsite
          </span>
        );
      default:
        return <span className="text-xs text-slate-400">-</span>;
    }
  };

  const hasActiveFilters = Boolean(searchInput || statusFilter || workModeFilter);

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
                placeholder={t("job_post_management_017", "Tìm tiêu đề, vị trí...")}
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
              <option value="">{t("job_post_management_018", "Tất cả trạng thái")}</option>
              <option value="ACTIVE">{t("job_post_management_013", "Đang hiển thị")}</option>
              <option value="PENDING">{t("job_post_management_014", "Chờ duyệt")}</option>
              <option value="HIDDEN">{t("job_post_management_016", "Đã ẩn")}</option>
              <option value="REJECTED">{t("job_post_management_015", "Bị từ chối")}</option>
            </select>

            <select
              value={workModeFilter}
              onChange={(e) => {
                setWorkModeFilter(e.target.value);
                setPage(1);
              }}
              className="h-9 cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
            >
              <option value="">{t("job_post_management_019", "Tất cả hình thức")}</option>
              <option value="ONSITE">Onsite</option>
              <option value="HYBRID">Hybrid</option>
              <option value="REMOTE">Remote</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                title={t("job_post_management_020", "Đặt lại bộ lọc")}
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
            <span>{t("job_post_management_021", "Làm mới")}</span>
          </button>
        </div>

        {/* Table */}
        <div className="block w-full overflow-x-auto">
          <table className="w-full border-collapse bg-transparent text-left">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/90">
                <SortableTh label={t("job_info", "Tin tuyển dụng")} field="title" sortBy={sortBy} sortDir={sortDir} onSort={handleSort} />
                <SortableTh label={t("job_post_management_022", "Vị trí")} field="position" sortBy={sortBy} sortDir={sortDir} onSort={handleSort} />
                <SortableTh label={t("salary", "Mức lương")} field="minSalary" sortBy={sortBy} sortDir={sortDir} onSort={handleSort} />
                <SortableTh label={t("job_post_management_023", "Hình thức")} field="workMode" sortBy={sortBy} sortDir={sortDir} onSort={handleSort} />
                <SortableTh label={t("status", "Trạng thái")} field="status" sortBy={sortBy} sortDir={sortDir} onSort={handleSort} />
                <SortableTh label={t("job_post_management_024", "Ngày đăng")} field="createdAt" sortBy={sortBy} sortDir={sortDir} onSort={handleSort} />
                <th className="px-5 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-slate-500">
                  {t("action_header", "Hành động")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-slate-400">
                    <i className="fas fa-circle-notch fa-spin mb-2 text-2xl text-emerald-600" />
                    <p className="text-xs font-medium">{t("loading", "Đang tải tin tuyển dụng...")}</p>
                  </td>
                </tr>
              ) : posts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-slate-400">
                    <i className="fas fa-briefcase mb-2 text-2xl text-slate-300" />
                    <p className="text-xs font-medium">{t("no_data_available", "Không có tin tuyển dụng nào phù hợp")}</p>
                  </td>
                </tr>
              ) : (
                posts.map((post) => (
                  <tr key={post.id} className="transition-colors hover:bg-emerald-50/30">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3 min-w-[230px] max-w-xs">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white">
                          {post.companyLogo ? (
                            <img src={post.companyLogo} alt="" className="h-full w-full object-contain" />
                          ) : (
                            <i className="fas fa-building text-sm text-slate-400" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-extrabold text-slate-900" title={post.title}>
                            {post.title}
                          </div>
                          <div className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-500">
                            <span className="font-semibold text-slate-600">{post.companyName || t("job_post_management_025", "Doanh nghiệp")}</span>
                            {post.location && (
                              <>
                                <span>•</span>
                                <span className="truncate">{post.location}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-3.5 text-xs font-semibold text-slate-700 whitespace-nowrap">
                      {post.position || "-"}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                        {formatSalary(post, t)}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">{renderWorkMode(post.workMode)}</td>

                    <td className="px-5 py-3.5 whitespace-nowrap">{renderStatus(post.status)}</td>

                    <td className="px-5 py-3.5 whitespace-nowrap text-xs text-slate-500">
                      <div>{formatDate(post.createdAt)}</div>
                      {post.expiredAt && (
                        <div className="text-xs text-slate-400">{t("job_post_management_026", "Hạn:")} {formatDate(post.expiredAt)}</div>
                      )}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onViewDetail(post)}
                          title={t("job_post_management_027", "Xem chi tiết")}
                          className="inline-flex h-8 items-center gap-1 rounded-xl bg-blue-50 px-3 text-xs font-bold text-blue-600 transition hover:bg-blue-100 hover:text-blue-700"
                        >
                          <i className="fas fa-eye text-[11px]" />
                          <span>{t("view", "Xem")}</span>
                        </button>

                        {post.status === "PENDING" && (
                          <>
                            <button
                              type="button"
                              onClick={() => onApprovePost(post.id)}
                              title={t("job_post_management_028", "Phê duyệt tin")}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition hover:bg-emerald-600 hover:text-white"
                            >
                              <i className="fas fa-check text-xs" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onRejectPost(post.id)}
                              title={t("job_post_management_029", "Từ chối tin")}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-red-50 text-red-600 transition hover:bg-red-600 hover:text-white"
                            >
                              <i className="fas fa-times text-xs" />
                            </button>
                          </>
                        )}

                        {(post.status === "ACTIVE" || post.status === "HIDDEN") && (
                          <button
                            type="button"
                            onClick={() => onToggleHidePost(post)}
                            title={post.status === "HIDDEN" ? t("job_post_management_030", "Hiện lại tin") : t("job_post_management_031", "Ẩn tin")}
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-xl transition ${
                              post.status === "HIDDEN"
                                ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white"
                                : "bg-red-50 text-red-600 hover:bg-red-600 hover:text-white"
                            }`}
                          >
                            <i className={`fas ${post.status === "HIDDEN" ? "fa-eye" : "fa-eye-slash"} text-xs`} />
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
