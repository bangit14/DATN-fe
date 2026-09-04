import React, { useState, useEffect, useRef } from "react";
import skillService from "../../services/skillService";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useTranslation } from "react-i18next";

export default function SkillManagement() {
  const { t } = useTranslation();
  
  // --- TABS & LOADING ---
  const [activeTab, setActiveTab] = useState("categories");
  const [loading, setLoading] = useState(true);
  
  // --- CATEGORIES STATE ---
  const [categories, setCategories] = useState([]);
  const [catPage, setCatPage] = useState(1);
  const [catPageSize, setCatPageSize] = useState(10);
  const [catTotal, setCatTotal] = useState(0);
  const [catTotalPages, setCatTotalPages] = useState(1);
  const [catSearch, setCatSearch] = useState("");
  const [debouncedCatSearch, setDebouncedCatSearch] = useState("");

  // --- SKILLS STATE ---
  const [skills, setSkills] = useState([]);
  const [skillPage, setSkillPage] = useState(1);
  const [skillPageSize, setSkillPageSize] = useState(10);
  const [skillTotal, setSkillTotal] = useState(0);
  const [skillTotalPages, setSkillTotalPages] = useState(1);
  const [skillSearch, setSkillSearch] = useState("");
  const [debouncedSkillSearch, setDebouncedSkillSearch] = useState("");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("");

  // All categories for modal & filter dropdown
  const [allCategoriesList, setAllCategoriesList] = useState([]);
  const loadedAllCatsRef = useRef(false);

  // --- MODAL STATE ---
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);

  // Form Data
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    categoryId: ""
  });

  // Debounce search inputs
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

  // Load all categories for dropdown when needed (lazy load once)
  const ensureAllCategoriesLoaded = async () => {
    if (loadedAllCatsRef.current) return;
    try {
      const data = await skillService.getAllCategories(1, 1000, "");
      const list = Array.isArray(data) ? data : (data?.list || []);
      setAllCategoriesList(list);
      loadedAllCatsRef.current = true;
    } catch (err) {
      console.error("Lỗi lấy danh mục:", err);
    }
  };

  // Fetch Categories data
  const fetchCategories = async () => {
    try {
      setLoading(true);
      const data = await skillService.getAllCategories(catPage, catPageSize, debouncedCatSearch);
      const list = Array.isArray(data) ? data : (data?.list || []);
      setCategories(list);
      setCatTotal(data?.total ?? list.length);
      setCatTotalPages(data?.totalPages || Math.max(1, Math.ceil((data?.total ?? list.length) / catPageSize)));
    } catch (error) {
      toast.error(t('error_loading', 'Lỗi khi tải dữ liệu'));
    } finally {
      setLoading(false);
    }
  };

  // Fetch Skills data
  const fetchSkills = async () => {
    try {
      setLoading(true);
      const data = await skillService.searchSkills(
        debouncedSkillSearch,
        skillPage,
        skillPageSize,
        selectedCategoryFilter || null
      );
      const list = Array.isArray(data) ? data : (data?.list || []);
      setSkills(list);
      setSkillTotal(data?.total ?? list.length);
      setSkillTotalPages(data?.totalPages || Math.max(1, Math.ceil((data?.total ?? list.length) / skillPageSize)));
    } catch (error) {
      toast.error(t('error_loading', 'Lỗi khi tải dữ liệu'));
    } finally {
      setLoading(false);
    }
  };

  // Handle clean tab switching with immediate loading indicator
  const handleTabChange = (newTab) => {
    if (newTab === activeTab) return;
    setLoading(true);
    setActiveTab(newTab);
  };

  // Trigger fetch on tab or filter change
  useEffect(() => {
    if (activeTab === "categories") {
      fetchCategories();
    } else {
      ensureAllCategoriesLoaded();
      fetchSkills();
    }
  }, [activeTab, catPage, catPageSize, debouncedCatSearch, skillPage, skillPageSize, debouncedSkillSearch, selectedCategoryFilter]);

  // --- MODAL HANDLERS ---
  const handleOpenModal = async (item = null) => {
    await ensureAllCategoriesLoaded();
    setIsEditing(!!item);
    setCurrentItem(item);
    
    if (item) {
      setFormData({
        name: item.name || "",
        description: item.description || "",
        categoryId: item.categoryId || (item.category ? item.category.id : "") || ""
      });
    } else {
      setFormData({
        name: "",
        description: "",
        categoryId: allCategoriesList.length > 0 ? allCategoriesList[0].id : (categories.length > 0 ? categories[0].id : "")
      });
    }
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('confirm_delete_text', 'Bạn có chắc chắn muốn xóa mục này?'))) return;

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
      toast.success(t('delete_success', 'Xóa thành công!'));
    } catch (error) {
      const msg = error.response?.data?.message || t('operation_failed', 'Thao tác thất bại');
      toast.error(msg);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (activeTab === "categories") {
        const payload = { 
            name: formData.name, 
            description: formData.description 
        };
        if (isEditing) {
          await skillService.updateCategory(currentItem.id, payload);
          toast.success(t('update_category_success', 'Cập nhật danh mục thành công!'));
        } else {
          await skillService.createCategory(payload);
          toast.success(t('create_category_success', 'Thêm danh mục mới thành công!'));
        }
        loadedAllCatsRef.current = false;
        fetchCategories();
        ensureAllCategoriesLoaded();
      } else {
        const payload = {
            name: formData.name,
            description: formData.description,
            categoryId: formData.categoryId
        };
        if (isEditing) {
          await skillService.updateSkill(currentItem.id, payload);
          toast.success(t('update_skill_success', 'Cập nhật kỹ năng thành công!'));
        } else {
          await skillService.createSkill(payload);
          toast.success(t('create_skill_success', 'Thêm kỹ năng mới thành công!'));
        }
        fetchSkills();
      }
      setShowModal(false);
    } catch (error) {
      const msg = error.response?.data?.message || t('operation_failed', 'Thao tác thất bại');
      toast.error(msg);
    }
  };

  const isCatTab = activeTab === "categories";
  const currentTotal = isCatTab ? catTotal : skillTotal;
  const currentPage = isCatTab ? catPage : skillPage;
  const currentTotalPages = isCatTab ? catTotalPages : skillTotalPages;
  const currentPageSize = isCatTab ? catPageSize : skillPageSize;
  const currentItems = isCatTab ? categories : skills;

  return (
    <div className="relative flex flex-col min-w-0 break-words w-full mb-6 shadow-sm rounded-2xl bg-white border border-gray-100 overflow-hidden">
      <ToastContainer position="top-right" autoClose={3000} />
      
      {/* TABS & ACTIONS TOOLBAR */}
      <div className="px-6 py-4 border-b border-gray-100 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            {/* Tab Buttons */}
            <div className="flex items-center gap-1.5 p-1 bg-gray-100 rounded-xl">
              <button
                onClick={() => handleTabChange("categories")}
                className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${
                  isCatTab ? "bg-white text-emerald-700 shadow-sm" : "text-gray-500 hover:text-gray-900"
                }`}
              >
                <i className="fas fa-folder mr-1.5 text-xs"></i>
                {t('category', 'Danh mục')}
              </button>
              <button
                onClick={() => handleTabChange("skills")}
                className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${
                  !isCatTab ? "bg-white text-emerald-700 shadow-sm" : "text-gray-500 hover:text-gray-900"
                }`}
              >
                <i className="fas fa-code mr-1.5 text-xs"></i>
                {t('skill', 'Kỹ năng')}
              </button>
            </div>

            {/* Search inputs */}
            {isCatTab ? (
              <div className="relative">
                <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs"></i>
                <input
                  type="text"
                  placeholder={t('search_category_placeholder', 'Tìm kiếm danh mục...')}
                  className="bg-gray-50 border border-gray-200 rounded-xl pl-8 pr-3 py-2 text-xs font-medium text-gray-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all w-56"
                  value={catSearch}
                  onChange={(e) => setCatSearch(e.target.value)}
                />
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <div className="relative">
                  <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs"></i>
                  <input
                    type="text"
                    placeholder={t('search_skill_placeholder', 'Tìm kiếm kỹ năng...')}
                    className="bg-gray-50 border border-gray-200 rounded-xl pl-8 pr-3 py-2 text-xs font-medium text-gray-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all w-52"
                    value={skillSearch}
                    onChange={(e) => setSkillSearch(e.target.value)}
                  />
                </div>

                <select 
                  className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-medium text-gray-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all cursor-pointer w-48"
                  value={selectedCategoryFilter}
                  onChange={(e) => {
                    setSelectedCategoryFilter(e.target.value);
                    setSkillPage(1);
                  }}
                >
                  <option value="">{t('all_categories', 'Tất cả danh mục')}</option>
                  {allCategoriesList.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <button
            onClick={() => handleOpenModal(null)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase px-4 py-2.5 rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <i className="fas fa-plus text-xs"></i>
            <span>{isCatTab ? t('add_category_btn', 'Thêm danh mục') : t('add_skill_btn', 'Thêm kỹ năng')}</span>
          </button>
        </div>
      </div>

      {/* TABLE */}
      <div className="block w-full overflow-x-auto">
        <table className="items-center w-full bg-transparent border-collapse">
          <thead>
            <tr>
              <th className="px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left bg-blueGray-50 text-blueGray-500 border-blueGray-100">
                {isCatTab ? t('category_name', 'Tên danh mục') : t('skill_name', 'Tên kỹ năng')}
              </th>
              {!isCatTab && (
                <th className="px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left bg-blueGray-50 text-blueGray-500 border-blueGray-100">
                    {t('belongs_to_category', 'Thuộc danh mục')}
                </th>
              )}
              <th className="px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left bg-blueGray-50 text-blueGray-500 border-blueGray-100">
                {t('description', 'Mô tả')}
              </th>
              <th className="px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-right bg-blueGray-50 text-blueGray-500 border-blueGray-100">
                {t('action_header', 'Hành động')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={isCatTab ? 3 : 4} className="text-center py-12 text-gray-400">
                  <i className="fas fa-circle-notch fa-spin text-2xl text-emerald-600 mb-2"></i>
                  <p className="text-xs">{t('loading', 'Đang tải dữ liệu...')}</p>
                </td>
              </tr>
            ) : currentItems.length === 0 ? (
              <tr>
                <td colSpan={isCatTab ? 3 : 4} className="text-center py-12 text-gray-400">
                  <i className="fas fa-inbox text-2xl text-gray-300 mb-2"></i>
                  <p className="text-xs">{t('no_data_found', 'Không tìm thấy bản ghi nào')}</p>
                </td>
              </tr>
            ) : (
              currentItems.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap font-bold text-xs text-blueGray-700">
                    {item.name}
                  </td>
                  {!isCatTab && (
                    <td className="px-6 py-4 whitespace-nowrap text-xs">
                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-200/80 px-2.5 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5">
                        <i className="fas fa-layer-group text-[10px] text-emerald-500"></i>
                        {item.category?.name || item.categoryName || "-"}
                      </span>
                    </td>
                  )}
                  <td className="px-6 py-4 text-xs text-gray-500 max-w-md truncate">
                    {item.description || "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-xs">
                    <button 
                      onClick={() => handleOpenModal(item)} 
                      title={t('edit', 'Chỉnh sửa')}
                      className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700 inline-flex items-center justify-center transition-all mr-2 cursor-pointer shadow-xs"
                    >
                      <i className="fas fa-edit text-xs"></i>
                    </button>
                    <button 
                      onClick={() => handleDelete(item.id)} 
                      title={t('delete', 'Xóa')}
                      className="w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 inline-flex items-center justify-center transition-all cursor-pointer shadow-xs"
                    >
                      <i className="fas fa-trash-alt text-xs"></i>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* MODERN PAGINATION TOOLBAR */}
      <div className="py-3.5 px-6 flex flex-wrap justify-between items-center gap-3 border-t border-gray-100 bg-gray-50/40">
        <div className="text-xs text-gray-500 font-medium flex items-center gap-2">
          <span>
            {t('showing_count', {
              count: currentItems.length,
              total: currentTotal,
              defaultValue: `Hiển thị ${currentItems.length} / tổng số ${currentTotal} mục`
            })}
          </span>
          <span className="text-gray-300">|</span>
          <label className="flex items-center gap-1 text-gray-500 text-xs">
            <span>{t('items_per_page', 'Số dòng:')}</span>
            <select
              className="bg-white border border-gray-200 rounded-lg px-2 py-1 text-xs outline-none cursor-pointer"
              value={currentPageSize}
              onChange={(e) => {
                const newSize = Number(e.target.value);
                if (isCatTab) {
                  setCatPageSize(newSize);
                  setCatPage(1);
                } else {
                  setSkillPageSize(newSize);
                  setSkillPage(1);
                }
              }}
            >
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
          </label>
        </div>

        <div className="flex items-center gap-2">
          <button 
            disabled={currentPage <= 1}
            onClick={() => {
              const newPage = Math.max(1, currentPage - 1);
              if (isCatTab) setCatPage(newPage);
              else setSkillPage(newPage);
            }}
            className="bg-white border border-gray-200 text-gray-700 px-3 py-1.5 rounded-xl text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 transition-all cursor-pointer flex items-center gap-1"
          >
            <i className="fas fa-chevron-left text-[10px]"></i>
            <span>{t('prev', 'Trước')}</span>
          </button>
          
          <span className="text-xs font-bold text-gray-700 px-2.5 py-1 bg-white border border-gray-200 rounded-lg">
            {t('page_info', {
              page: currentPage,
              total: currentTotalPages || 1,
              defaultValue: `Trang ${currentPage} / ${currentTotalPages || 1}`
            })}
          </span>

          <button 
            disabled={currentPage >= currentTotalPages}
            onClick={() => {
              const newPage = Math.min(currentTotalPages, currentPage + 1);
              if (isCatTab) setCatPage(newPage);
              else setSkillPage(newPage);
            }}
            className="bg-white border border-gray-200 text-gray-700 px-3 py-1.5 rounded-xl text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 transition-all cursor-pointer flex items-center gap-1"
          >
            <span>{t('next', 'Sau')}</span>
            <i className="fas fa-chevron-right text-[10px]"></i>
          </button>
        </div>
      </div>

      {/* MODAL */}
      {showModal && (
        <>
          <div className="justify-center items-center flex overflow-x-hidden overflow-y-auto fixed inset-0 z-50 outline-none focus:outline-none">
            <div className="relative w-full my-6 mx-auto max-w-lg">
              <div className="border-0 rounded-2xl shadow-xl relative flex flex-col w-full bg-white outline-none focus:outline-none">
                <div className="flex items-start justify-between p-5 border-b border-solid border-gray-100 rounded-t">
                  <h3 className="text-lg font-bold text-gray-800">
                    {isEditing ? t('update', 'Chỉnh sửa') : t('add_new', 'Thêm mới')} {isCatTab ? t('category', 'Danh mục') : t('skill', 'Kỹ năng')}
                  </h3>
                  <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl font-bold cursor-pointer">×</button>
                </div>
                
                <form onSubmit={handleSubmit} className="p-6">
                  <div className="mb-4">
                    <label className="block uppercase text-gray-700 text-xs font-bold mb-2">
                      {isCatTab ? t('category_name', 'Tên danh mục') : t('skill_name', 'Tên kỹ năng')}
                    </label>
                    <input 
                      type="text" 
                      className="border border-gray-200 px-3 py-2.5 text-gray-700 bg-gray-50 rounded-xl text-xs font-medium focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 w-full transition-all"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      required
                      placeholder="Nhập tên..."
                    />
                  </div>

                  {!isCatTab && (
                    <div className="mb-4">
                      <label className="block uppercase text-gray-700 text-xs font-bold mb-2">{t('category', 'Danh mục')}</label>
                      <select 
                        className="border border-gray-200 px-3 py-2.5 text-gray-700 bg-gray-50 rounded-xl text-xs font-medium focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 w-full transition-all cursor-pointer"
                        value={formData.categoryId}
                        onChange={(e) => setFormData({...formData, categoryId: e.target.value})}
                        required
                      >
                        <option value="">{t('select_category', '-- Chọn danh mục --')}</option>
                        {allCategoriesList.map(cat => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="mb-4">
                    <label className="block uppercase text-gray-700 text-xs font-bold mb-2">{t('description', 'Mô tả')}</label>
                    <textarea 
                      className="border border-gray-200 px-3 py-2.5 text-gray-700 bg-gray-50 rounded-xl text-xs font-medium focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 w-full transition-all"
                      rows="3"
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      placeholder="Mô tả chi tiết..."
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-4 border-t border-solid border-gray-100 rounded-b">
                    <button
                      className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition-all cursor-pointer"
                      type="button"
                      onClick={() => setShowModal(false)}
                    >
                      {t('close', 'Đóng')}
                    </button>
                    <button
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase px-5 py-2.5 rounded-xl shadow-sm transition-all cursor-pointer"
                      type="submit"
                    >
                      {t('save', 'Lưu thay đổi')}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
          <div className="opacity-40 fixed inset-0 z-40 bg-black"></div>
        </>
      )}

    </div>
  );
}