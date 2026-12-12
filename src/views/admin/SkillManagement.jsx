import React, { useState, useEffect, useRef } from "react";
import skillService from "../../services/skillService";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useTranslation } from "react-i18next";
import Swal from "sweetalert2";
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

export default function SkillManagement() {
  const { t } = useTranslation();

  // TABS & LOADING
  const [activeTab, setActiveTab] = useState("categories");
  const [loading, setLoading] = useState(true);

  // CATEGORIES STATE
  const [categories, setCategories] = useState([]);
  const [catPage, setCatPage] = useState(1);
  const [catPageSize, setCatPageSize] = useState(10);
  const [catTotal, setCatTotal] = useState(0);
  const [catTotalPages, setCatTotalPages] = useState(1);
  const [catSearch, setCatSearch] = useState("");
  const [debouncedCatSearch, setDebouncedCatSearch] = useState("");
  const [catSortBy, setCatSortBy] = useState("name");
  const [catSortDir, setCatSortDir] = useState("asc");

  // SKILLS STATE
  const [skills, setSkills] = useState([]);
  const [skillPage, setSkillPage] = useState(1);
  const [skillPageSize, setSkillPageSize] = useState(10);
  const [skillTotal, setSkillTotal] = useState(0);
  const [skillTotalPages, setSkillTotalPages] = useState(1);
  const [skillSearch, setSkillSearch] = useState("");
  const [debouncedSkillSearch, setDebouncedSkillSearch] = useState("");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("");
  const [skillSortBy, setSkillSortBy] = useState("name");
  const [skillSortDir, setSkillSortDir] = useState("asc");

  // All categories for modal & filter dropdown
  const [allCategoriesList, setAllCategoriesList] = useState([]);
  const loadedAllCatsRef = useRef(false);

  // MODAL STATE
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    categoryId: "",
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedCatSearch(catSearch);
      setCatPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [catSearch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSkillSearch(skillSearch);
      setSkillPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [skillSearch]);

  const ensureAllCategoriesLoaded = async () => {
    if (loadedAllCatsRef.current) return;
    try {
      const data = await skillService.getAllCategories(1, 1000, "");
      const list = Array.isArray(data) ? data : data?.list || [];
      setAllCategoriesList(list);
      loadedAllCatsRef.current = true;
    } catch (err) {
      console.error("Lỗi lấy danh mục:", err);
    }
  };

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const data = await skillService.getAllCategories(
        catPage,
        catPageSize,
        debouncedCatSearch,
        catSortBy,
        catSortDir
      );
      const list = Array.isArray(data) ? data : data?.list || [];
      setCategories(list);
      setCatTotal(data?.total ?? list.length);
      setCatTotalPages(
        Math.max(1, data?.totalPages || Math.ceil((data?.total ?? list.length) / catPageSize))
      );
    } catch {
      toast.error(t("error_loading", "Lỗi khi tải dữ liệu"));
    } finally {
      setLoading(false);
    }
  };

  const fetchSkills = async () => {
    try {
      setLoading(true);
      const data = await skillService.searchSkills(
        debouncedSkillSearch,
        skillPage,
        skillPageSize,
        selectedCategoryFilter || null,
        skillSortBy,
        skillSortDir
      );
      const list = Array.isArray(data) ? data : data?.list || [];
      setSkills(list);
      setSkillTotal(data?.total ?? list.length);
      setSkillTotalPages(
        Math.max(1, data?.totalPages || Math.ceil((data?.total ?? list.length) / skillPageSize))
      );
    } catch {
      toast.error(t("error_loading", "Lỗi khi tải dữ liệu"));
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (newTab) => {
    if (newTab === activeTab) return;
    setLoading(true);
    setActiveTab(newTab);
  };

  useEffect(() => {
    if (activeTab === "categories") {
      fetchCategories();
    } else {
      ensureAllCategoriesLoaded();
      fetchSkills();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    activeTab,
    catPage,
    catPageSize,
    debouncedCatSearch,
    catSortBy,
    catSortDir,
    skillPage,
    skillPageSize,
    debouncedSkillSearch,
    selectedCategoryFilter,
    skillSortBy,
    skillSortDir,
  ]);

  const handleSort = (field) => {
    if (activeTab === "categories") {
      setCatPage(1);
      if (catSortBy === field) {
        setCatSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
      } else {
        setCatSortBy(field);
        setCatSortDir(field === "createdAt" || field === "id" ? "desc" : "asc");
      }
    } else {
      setSkillPage(1);
      if (skillSortBy === field) {
        setSkillSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
      } else {
        setSkillSortBy(field);
        setSkillSortDir(field === "createdAt" || field === "id" ? "desc" : "asc");
      }
    }
  };

  const handleOpenModal = async (item = null) => {
    await ensureAllCategoriesLoaded();
    setIsEditing(!!item);
    setCurrentItem(item);

    if (item) {
      setFormData({
        name: item.name || "",
        description: item.description || "",
        categoryId: item.categoryId || (item.category ? item.category.id : "") || "",
      });
    } else {
      setFormData({
        name: "",
        description: "",
        categoryId:
          allCategoriesList.length > 0
            ? allCategoriesList[0].id
            : categories.length > 0
            ? categories[0].id
            : "",
      });
    }
    setShowModal(true);
  };

  const handleDelete = async (id, name = "") => {
    const result = await Swal.fire({
      title: t("skill_management_001", "Xác nhận xóa?"),
      text: name ? t("skill_management_002", "Bạn có chắc muốn xóa \"{{v0}}\"?", { v0: name }) : t("confirm_delete_text", "Bạn có chắc chắn muốn xóa mục này?"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: t("skill_management_003", "Xóa"),
      cancelButtonText: t("skill_management_004", "Hủy"),
    });
    if (!result.isConfirmed) return;

    try {
      if (activeTab === "categories") {
        await skillService.deleteCategory(id);
        loadedAllCatsRef.current = false;
        fetchCategories();
        ensureAllCategoriesLoaded();
      } else {
        await skillService.deleteSkill(id);
        fetchSkills();
      }
      toast.success(t("delete_success", "Xóa thành công!"));
    } catch (error) {
      const msg = error.response?.data?.message || t("operation_failed", "Thao tác thất bại");
      toast.error(msg);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (activeTab === "categories") {
        const payload = {
          name: formData.name,
          description: formData.description,
        };
        if (isEditing) {
          await skillService.updateCategory(currentItem.id, payload);
          toast.success(t("update_category_success", "Cập nhật danh mục thành công!"));
        } else {
          await skillService.createCategory(payload);
          toast.success(t("create_category_success", "Thêm danh mục mới thành công!"));
        }
        loadedAllCatsRef.current = false;
        fetchCategories();
        ensureAllCategoriesLoaded();
      } else {
        const payload = {
          name: formData.name,
          description: formData.description,
          categoryId: formData.categoryId,
        };
        if (isEditing) {
          await skillService.updateSkill(currentItem.id, payload);
          toast.success(t("update_skill_success", "Cập nhật kỹ năng thành công!"));
        } else {
          await skillService.createSkill(payload);
          toast.success(t("create_skill_success", "Thêm kỹ năng mới thành công!"));
        }
        fetchSkills();
      }
      setShowModal(false);
    } catch (error) {
      const msg = error.response?.data?.message || t("operation_failed", "Thao tác thất bại");
      toast.error(msg);
    }
  };

  const isCatTab = activeTab === "categories";
  const currentTotal = isCatTab ? catTotal : skillTotal;
  const currentPage = isCatTab ? catPage : skillPage;
  const currentTotalPages = isCatTab ? catTotalPages : skillTotalPages;
  const currentPageSize = isCatTab ? catPageSize : skillPageSize;
  const currentItems = isCatTab ? categories : skills;
  const currentSortBy = isCatTab ? catSortBy : skillSortBy;
  const currentSortDir = isCatTab ? catSortDir : skillSortDir;

  return (
    <div className="relative mb-6 flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm break-words">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* COMPACT TOOLBAR */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-white px-5 py-3.5">
        <div className="flex flex-1 flex-wrap items-center gap-2.5 min-w-[260px]">
          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleTabChange("categories")}
              className={`h-7 cursor-pointer rounded-lg px-3 text-xs font-bold transition-all ${
                isCatTab ? "bg-white text-emerald-700 shadow-2xs" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <i className="fas fa-folder mr-1.5 text-[11px]" />
              {t("category", "Danh mục")}
            </button>
            <button
              type="button"
              onClick={() => handleTabChange("skills")}
              className={`h-7 cursor-pointer rounded-lg px-3 text-xs font-bold transition-all ${
                !isCatTab ? "bg-white text-emerald-700 shadow-2xs" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <i className="fas fa-code mr-1.5 text-[11px]" />
              {t("skill", "Kỹ năng")}
            </button>
          </div>

          {isCatTab ? (
            <div className="relative w-full sm:w-60">
              <i className="fas fa-search pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400" />
              <input
                type="text"
                placeholder={t("search_category_placeholder", "Tìm danh mục...")}
                className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-7 text-xs font-medium text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                value={catSearch}
                onChange={(e) => setCatSearch(e.target.value)}
              />
              {catSearch && (
                <button
                  type="button"
                  onClick={() => setCatSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <i className="fas fa-times text-xs" />
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="relative w-full sm:w-56">
                <i className="fas fa-search pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400" />
                <input
                  type="text"
                  placeholder={t("search_skill_placeholder", "Tìm kỹ năng...")}
                  className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-7 text-xs font-medium text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                  value={skillSearch}
                  onChange={(e) => setSkillSearch(e.target.value)}
                />
                {skillSearch && (
                  <button
                    type="button"
                    onClick={() => setSkillSearch("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <i className="fas fa-times text-xs" />
                  </button>
                )}
              </div>

              <select
                className="h-9 w-48 cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                value={selectedCategoryFilter}
                onChange={(e) => {
                  setSelectedCategoryFilter(e.target.value);
                  setSkillPage(1);
                }}
              >
                <option value="">{t("all_categories", "Tất cả danh mục")}</option>
                {allCategoriesList.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => handleOpenModal(null)}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-bold text-white shadow-2xs transition-all hover:bg-emerald-700"
        >
          <i className="fas fa-plus text-[11px]" />
          <span>{isCatTab ? t("add_category_btn", "Thêm danh mục") : t("add_skill_btn", "Thêm kỹ năng")}</span>
        </button>
      </div>

      {/* TABLE */}
      <div className="block w-full overflow-x-auto">
        <table className="w-full border-collapse bg-transparent text-left">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/90">
              <SortableTh label="ID" field="id" sortBy={currentSortBy} sortDir={currentSortDir} onSort={handleSort} className="w-20" />
              <SortableTh
                label={isCatTab ? t("category_name", "Tên danh mục") : t("skill_name", "Tên kỹ năng")}
                field="name"
                sortBy={currentSortBy}
                sortDir={currentSortDir}
                onSort={handleSort}
              />
              {!isCatTab && (
                <SortableTh
                  label={t("belongs_to_category", "Thuộc danh mục")}
                  field="categoryName"
                  sortBy={currentSortBy}
                  sortDir={currentSortDir}
                  onSort={handleSort}
                />
              )}
              <SortableTh
                label={t("description", "Mô tả")}
                field="description"
                sortBy={currentSortBy}
                sortDir={currentSortDir}
                onSort={handleSort}
              />
              <SortableTh
                label={t("skill_management_005", "Ngày tạo")}
                field="createdAt"
                sortBy={currentSortBy}
                sortDir={currentSortDir}
                onSort={handleSort}
              />
              <th className="px-5 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-slate-500">
                {t("action_header", "Hành động")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={isCatTab ? 5 : 6} className="py-14 text-center text-slate-400">
                  <i className="fas fa-circle-notch fa-spin mb-2 text-2xl text-emerald-600" />
                  <p className="text-xs font-medium">{t("loading", "Đang tải dữ liệu...")}</p>
                </td>
              </tr>
            ) : currentItems.length === 0 ? (
              <tr>
                <td colSpan={isCatTab ? 5 : 6} className="py-14 text-center text-slate-400">
                  <i className="fas fa-inbox mb-2 text-2xl text-slate-300" />
                  <p className="text-xs font-medium">{t("no_data_found", "Không tìm thấy bản ghi nào")}</p>
                </td>
              </tr>
            ) : (
              currentItems.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-emerald-50/30">
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-600">
                      #{item.id}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap text-xs font-extrabold text-slate-900">
                    {item.name}
                  </td>
                  {!isCatTab && (
                    <td className="px-5 py-3.5 whitespace-nowrap text-xs">
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200/80 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                        <i className="fas fa-layer-group text-[10px] text-emerald-500" />
                        {item.category?.name || item.categoryName || "-"}
                      </span>
                    </td>
                  )}
                  <td className="max-w-md truncate px-5 py-3.5 text-xs text-slate-500" title={item.description || ""}>
                    {item.description || "-"}
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap text-xs text-slate-500">
                    {formatDate(item.createdAt)}
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap text-right text-xs">
                    <button
                      type="button"
                      onClick={() => handleOpenModal(item)}
                      title={t("edit", "Chỉnh sửa")}
                      className="mr-2 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-blue-50 text-blue-600 shadow-2xs transition-all hover:bg-blue-100 hover:text-blue-700"
                    >
                      <i className="fas fa-edit text-xs" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id, item.name)}
                      title={t("delete", "Xóa")}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-red-50 text-red-600 shadow-2xs transition-all hover:bg-red-100 hover:text-red-700"
                    >
                      <i className="fas fa-trash-alt text-xs" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* UNIFIED PAGINATION */}
      <AdminPagination
        page={currentPage}
        totalPages={currentTotalPages}
        totalItems={currentTotal}
        visibleCount={currentItems.length}
        pageSize={currentPageSize}
        onPageChange={(newPage) => {
          if (isCatTab) setCatPage(newPage);
          else setSkillPage(newPage);
        }}
        onPageSizeChange={(newSize) => {
          if (isCatTab) {
            setCatPageSize(newSize);
            setCatPage(1);
          } else {
            setSkillPageSize(newSize);
            setSkillPage(1);
          }
        }}
      />

      {/* MODAL */}
      {showModal && (
        <>
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-x-hidden overflow-y-auto p-4 outline-none focus:outline-none">
            <div className="relative mx-auto my-6 w-full max-w-lg">
              <div className="relative flex w-full flex-col overflow-hidden rounded-2xl border-0 bg-white shadow-2xl outline-none focus:outline-none">
                <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/70 p-5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <i className={`fas ${isCatTab ? "fa-folder" : "fa-code"}`} />
                    </div>
                    <h3 className="text-base font-extrabold text-gray-900">
                      {isEditing ? t("update", "Chỉnh sửa") : t("add_new", "Thêm mới")}{" "}
                      {isCatTab ? t("category", "Danh mục") : t("skill", "Kỹ năng")}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-xl text-gray-400 hover:bg-gray-200 hover:text-gray-600"
                  >
                    &times;
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4 p-6">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-gray-700">
                      {isCatTab ? t("category_name", "Tên danh mục") : t("skill_name", "Tên kỹ năng")} *
                    </label>
                    <input
                      type="text"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm font-medium text-gray-800 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      placeholder={t("skill_management_006", "Nhập tên...")}
                    />
                  </div>

                  {!isCatTab && (
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-gray-700">
                        {t("category", "Danh mục")} *
                      </label>
                      <select
                        className="w-full cursor-pointer rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm font-medium text-gray-800 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                        value={formData.categoryId}
                        onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                        required
                      >
                        <option value="">{t("select_category", "-- Chọn danh mục --")}</option>
                        {allCategoriesList.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-gray-700">
                      {t("description", "Mô tả")}
                    </label>
                    <textarea
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm font-medium text-gray-800 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                      rows={3}
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder={t("skill_management_007", "Mô tả chi tiết...")}
                    />
                  </div>

                  <div className="flex justify-end gap-2.5 border-t border-gray-100 pt-4">
                    <button
                      className="cursor-pointer rounded-xl bg-gray-100 px-4 py-2 text-xs font-bold text-gray-700 transition hover:bg-gray-200"
                      type="button"
                      onClick={() => setShowModal(false)}
                    >
                      {t("close", "Đóng")}
                    </button>
                    <button
                      className="cursor-pointer rounded-xl bg-emerald-600 px-5 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-emerald-700"
                      type="submit"
                    >
                      {t("save", "Lưu thay đổi")}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
          <div className="fixed inset-0 z-40 bg-black opacity-40 backdrop-blur-xs" />
        </>
      )}
    </div>
  );
}
