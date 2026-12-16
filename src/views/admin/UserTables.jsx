import React, { useState, useEffect } from "react";
import apiClient from "../../services/apiClient";
import jobService from "../../services/jobService";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useTranslation } from "react-i18next";
import { safeUrl } from "utils/safeUrl";
import AdminPagination from "components/common/AdminPagination";
import SortableTh from "components/common/SortableTh";
import SearchableSelectInput from "components/common/SearchableSelectInput";

export default function UserTables() {
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ page: 0, totalPages: 1, totalItems: 0 });
  const [pageSize, setPageSize] = useState(10);

  // Search, Filter & Sort state
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortDir, setSortDir] = useState("desc");

  // Lock/Unlock Confirmation Modal State
  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // User Detail Modal State
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [detailUser, setDetailUser] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [showCreateEmployer, setShowCreateEmployer] = useState(false);
  const [creatingEmployer, setCreatingEmployer] = useState(false);
  const [industries, setIndustries] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [companyLogoFile, setCompanyLogoFile] = useState(null);
  const [companyLogoPreview, setCompanyLogoPreview] = useState("");
  const [employerForm, setEmployerForm] = useState({
    email: "",
    password: "",
    fullName: "",
    phone: "",
    companyName: "",
    companyTaxCode: "",
    companyIndustry: "",
    companyDescription: "",
    companyLogoUrl: "",
    companyWebsiteUrl: "",
    companyAddress: "",
    companySize: "",
  });
  // Typing or picking the name of a company already in the system adds the employer to it.
  const typedCompany = employerForm.companyName.trim().toLowerCase();
  const existingCompany = companies.find((c) => c.name.trim().toLowerCase() === typedCompany);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchUsers = async (page = 0) => {
    setLoading(true);
    try {
      const response = await apiClient.get("/auth/v1/admin/users", {
        params: {
          q: debouncedSearch.trim() || null,
          role: roleFilter || null,
          status: statusFilter || null,
          page,
          size: pageSize,
          sortBy,
          sortDir,
        },
      });

      if (response.data.success) {
        const data = response.data.data || {};
        const items = data.items || [];
        const totalItems = data.totalItems ?? data.totalElements ?? items.length;
        const totalPages = Math.max(1, data.totalPages || Math.ceil(totalItems / pageSize) || 1);
        setUsers(items);
        setPagination({
          page: data.page || 0,
          totalPages,
          totalItems,
        });
      }
    } catch (error) {
      console.error("Lỗi tải danh sách người dùng:", error);
      toast.error(t("fetch_users_error", "Lỗi khi tải danh sách người dùng"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, roleFilter, statusFilter, pageSize, sortBy, sortDir]);

  useEffect(() => {
    const loadIndustries = async () => {
      try {
        const result = await jobService.getIndustries();
        const items = Array.isArray(result) ? result : result?.list || result?.items || [];
        setIndustries(items);
      } catch (error) {
        console.error("Không thể tải danh sách lĩnh vực:", error);
      }
    };

    loadIndustries();
  }, []);

  // Reloaded on every open, so a company created a moment ago is in the list.
  useEffect(() => {
    if (!showCreateEmployer) return;
    apiClient
      .get("/profile/companies")
      .then((res) => setCompanies(res.data?.data || []))
      .catch((error) => console.error("Không thể tải danh sách công ty:", error));
  }, [showCreateEmployer]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortDir(field === "createdAt" || field === "id" ? "desc" : "asc");
    }
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setRoleFilter("");
    setStatusFilter("");
    setSortBy("createdAt");
    setSortDir("desc");
  };

  // Mở modal xác nhận khóa/mở khóa
  const handleRequestToggle = (user) => {
    setSelectedUser(user);
    setShowModal(true);
  };

  // Mở modal chi tiết người dùng
  const handleViewDetail = async (user) => {
    setLoadingDetail(true);
    setShowDetailModal(true);
    try {
      const response = await apiClient.get(`/auth/v1/admin/users/${user.id}`);
      if (response.data.success) {
        setDetailUser(response.data.data);
      } else {
        setDetailUser(user);
      }
    } catch (err) {
      console.error("Lỗi lấy chi tiết người dùng:", err);
      setDetailUser(user);
    } finally {
      setLoadingDetail(false);
    }
  };

  // Gọi API đổi trạng thái
  const handleConfirmToggle = async () => {
    if (!selectedUser) return;

    const currentStatus = selectedUser.status;
    const newStatus = currentStatus === "ACTIVE" ? "BANNED" : "ACTIVE";

    try {
      await apiClient.patch(`/auth/v1/admin/users/${selectedUser.id}/status`, {
        status: newStatus,
      });

      fetchUsers(pagination.page);

      if (detailUser && detailUser.id === selectedUser.id) {
        setDetailUser({ ...detailUser, status: newStatus });
      }

      if (newStatus === "ACTIVE") {
        toast.success(
          t("unlock_success", {
            email: selectedUser.email,
            defaultValue: `Đã mở khóa tài khoản ${selectedUser.email} thành công!`,
          })
        );
      } else {
        toast.success(
          t("lock_success", {
            email: selectedUser.email,
            defaultValue: `Đã khóa tài khoản ${selectedUser.email} thành công!`,
          })
        );
      }
    } catch (error) {
      const msg = error.response?.data?.message || t("error", "Có lỗi xảy ra");
      toast.error(msg);
    } finally {
      setShowModal(false);
      setSelectedUser(null);
    }
  };

  const handleCreateEmployer = async (event) => {
    event.preventDefault();
    setCreatingEmployer(true);
    try {
      let logoUrl = employerForm.companyLogoUrl;
      if (companyLogoFile && !existingCompany) {
        const uploadData = new FormData();
        uploadData.append("file", companyLogoFile);
        const uploadResponse = await apiClient.post("/profile/internal/companies/logo-upload", uploadData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        logoUrl = uploadResponse.data?.data || "";
      }

      const { email, password, fullName, phone } = employerForm;
      await apiClient.post(
        "/auth/v1/admin/users/employers",
        existingCompany
          ? { email, password, fullName, phone, companyId: existingCompany.id }
          : { ...employerForm, companyLogoUrl: logoUrl }
      );
      toast.success(t("user_tables_001", "Đã tạo tài khoản nhà tuyển dụng và hồ sơ employer."));
      setShowCreateEmployer(false);
      setEmployerForm({
        email: "",
        password: "",
        fullName: "",
        phone: "",
        companyName: "",
        companyTaxCode: "",
        companyIndustry: "",
        companyDescription: "",
        companyLogoUrl: "",
        companyWebsiteUrl: "",
        companyAddress: "",
        companySize: "",
      });
      setCompanyLogoFile(null);
      setCompanyLogoPreview("");
      fetchUsers(pagination.page);
    } catch (error) {
      toast.error(error.response?.data?.message || t("user_tables_002", "Không thể tạo tài khoản nhà tuyển dụng."));
    } finally {
      setCreatingEmployer(false);
    }
  };

  const getRoleBadge = (role) => {
    const r = role?.toUpperCase();
    if (r === "EMPLOYER") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200/80 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
          <i className="fas fa-building text-[10px] text-blue-500" />
          {t("employer", "Nhà tuyển dụng")}
        </span>
      );
    }
    if (r === "SUPER_ADMIN" || r === "SYSTEM_ADMIN" || r === "ADMIN") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-purple-200/80 bg-purple-50 px-2.5 py-1 text-xs font-semibold text-purple-700">
          <i className="fas fa-shield-alt text-[10px] text-purple-500" />
          {t("super_admin", "Quản trị viên")}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200/80 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
        <i className="fas fa-user-graduate text-[10px] text-emerald-500" />
        {t("candidate", "Ứng viên")}
      </span>
    );
  };

  const getStatusBadge = (status) => {
    if (status === "ACTIVE") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          {t("active", "Hoạt động")}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
        <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
        {t("banned", "Đã khóa")}
      </span>
    );
  };

  const formatDate = (iso) => {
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
  };

  const isCandidate = detailUser?.role === "CANDIDATE";
  const isEmployer = detailUser?.role === "EMPLOYER";
  const hasActiveFilters = Boolean(searchInput || roleFilter || statusFilter);

  return (
    <div className="relative mb-6 flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm break-words">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* CREATE EMPLOYER MODAL */}
      {showCreateEmployer && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-xs">
          <div className="my-4 max-h-[calc(100vh-2rem)] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <div>
                <h3 className="text-base font-extrabold text-gray-900">{t("user_tables_003", "Tạo tài khoản nhà tuyển dụng")}</h3>
                <p className="mt-1 text-xs text-gray-500">{t("user_tables_004", "Chỉ admin hệ thống được tạo tài khoản employer.")}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateEmployer(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-lg text-gray-400 hover:bg-gray-100"
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleCreateEmployer} className="grid grid-cols-1 gap-4 p-6 md:grid-cols-2">
              <div className="grid grid-cols-1 gap-4 md:col-span-2 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-gray-700">{t("user_tables_005", "Họ và tên người đại diện *")}</label>
                  <input
                    required
                    value={employerForm.fullName}
                    onChange={(e) => setEmployerForm({ ...employerForm, fullName: e.target.value })}
                    placeholder={t("user_tables_006", "Ví dụ: Nguyễn Văn A")}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-gray-700">{t("user_tables_007", "Email đăng nhập *")}</label>
                    <input
                      type="email"
                      required
                      value={employerForm.email}
                      onChange={(e) => setEmployerForm({ ...employerForm, email: e.target.value })}
                      placeholder="hr@company.com"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-gray-700">{t("user_tables_008", "Mật khẩu tạm thời *")}</label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={employerForm.password}
                      onChange={(e) => setEmployerForm({ ...employerForm, password: e.target.value })}
                      placeholder={t("user_tables_009", "Tối thiểu 8 ký tự")}
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-gray-700">{t("user_tables_010", "Số điện thoại")}</label>
                  <input
                    value={employerForm.phone}
                    onChange={(e) => setEmployerForm({ ...employerForm, phone: e.target.value })}
                    placeholder={t("user_tables_011", "Nhập số điện thoại")}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                  />
                </div>
              </div>
              <div className="border-t border-gray-100 pt-4 md:col-span-2">
                <h4 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-gray-900">
                  <i className="fas fa-building text-emerald-600" /> {t("user_tables_012", "Thông tin công ty")}
                </h4>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-gray-700">{t("user_tables_013", "Tên công ty *")}</label>
                    <SearchableSelectInput
                      required
                      value={employerForm.companyName}
                      onChange={(companyName) => setEmployerForm({ ...employerForm, companyName })}
                      options={companies.map((c) => ({ label: c.name }))}
                      placeholder={t("user_tables_058", "Chọn công ty có sẵn hoặc nhập tên công ty mới")}
                    />
                    {existingCompany && (
                      <p className="mt-1.5 text-xs text-emerald-700">
                        {t("user_tables_059", "Tài khoản sẽ thuộc công ty có sẵn này, bài đăng được tính cho công ty.")}
                      </p>
                    )}
                  </div>
                  {!existingCompany && (
                    <>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-gray-700">{t("user_tables_015", "Mã số thuế")}</label>
                        <input
                          value={employerForm.companyTaxCode}
                          onChange={(e) => setEmployerForm({ ...employerForm, companyTaxCode: e.target.value })}
                          placeholder={t("user_tables_016", "Nhập mã số thuế công ty")}
                          className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs font-bold text-gray-700">{t("user_tables_017", "Lĩnh vực")}</label>
                          <select
                            required
                            value={employerForm.companyIndustry}
                            onChange={(e) => setEmployerForm({ ...employerForm, companyIndustry: e.target.value })}
                            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                          >
                            <option value="">{t("user_tables_018", "Chọn lĩnh vực")}</option>
                            {industries.map((industry) => (
                              <option key={industry.id || industry.slug || industry.name} value={industry.name}>
                                {industry.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-bold text-gray-700">{t("user_tables_019", "Quy mô công ty")}</label>
                          <select
                            value={employerForm.companySize}
                            onChange={(e) => setEmployerForm({ ...employerForm, companySize: e.target.value })}
                            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                          >
                            <option value="">{t("user_tables_020", "Chọn quy mô")}</option>
                            <option value="1-10 nhân sự">{t("user_tables_021", "1-10 nhân sự")}</option>
                            <option value="11-50 nhân sự">{t("user_tables_022", "11-50 nhân sự")}</option>
                            <option value="51-200 nhân sự">{t("user_tables_023", "51-200 nhân sự")}</option>
                            <option value="201-500 nhân sự">{t("user_tables_024", "201-500 nhân sự")}</option>
                            <option value="500+ nhân sự">{t("user_tables_025", "500+ nhân sự")}</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-gray-700">{t("user_tables_026", "Logo công ty")}</label>
                        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/50 px-3 py-2.5 transition hover:border-emerald-500 hover:bg-emerald-50">
                          <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg bg-white text-emerald-600 shadow-sm">
                            {companyLogoPreview ? (
                              <img src={companyLogoPreview} alt="Logo preview" className="h-full w-full object-contain" />
                            ) : (
                              <i className="fas fa-cloud-arrow-up" />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-xs font-bold text-gray-700">
                              {companyLogoFile?.name || t("user_tables_027", "Chọn ảnh logo công ty")}
                            </span>
                            <span className="block text-xs text-gray-500">{t("user_tables_028", "PNG, JPG hoặc WEBP")}</span>
                          </span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              setCompanyLogoFile(file);
                              setCompanyLogoPreview(URL.createObjectURL(file));
                            }}
                          />
                        </label>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-gray-700">Website</label>
                        <input
                          type="url"
                          value={employerForm.companyWebsiteUrl}
                          onChange={(e) => setEmployerForm({ ...employerForm, companyWebsiteUrl: e.target.value })}
                          placeholder="https://congty.vn"
                          className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-gray-700">{t("user_tables_029", "Địa chỉ trụ sở")}</label>
                        <input
                          value={employerForm.companyAddress}
                          onChange={(e) => setEmployerForm({ ...employerForm, companyAddress: e.target.value })}
                          placeholder={t("user_tables_030", "Địa chỉ công ty")}
                          className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-gray-700">{t("user_tables_031", "Giới thiệu công ty")}</label>
                        <textarea
                          rows={3}
                          value={employerForm.companyDescription}
                          onChange={(e) => setEmployerForm({ ...employerForm, companyDescription: e.target.value })}
                          placeholder={t("user_tables_032", "Mô tả ngắn về công ty, sản phẩm hoặc môi trường làm việc")}
                          className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>
              <div className="flex justify-end gap-2 border-t border-gray-100 pt-4 md:col-span-2">
                <button
                  type="button"
                  onClick={() => setShowCreateEmployer(false)}
                  className="rounded-xl bg-gray-100 px-4 py-2 text-sm font-bold text-gray-700 hover:bg-gray-200"
                >
                  {t("user_tables_033", "Hủy")}
                </button>
                <button
                  type="submit"
                  disabled={creatingEmployer}
                  className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {creatingEmployer ? t("user_tables_034", "Đang tạo...") : t("user_tables_035", "Tạo tài khoản")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL */}
      {showModal && selectedUser && (
        <>
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-x-hidden overflow-y-auto p-4 outline-none focus:outline-none">
            <div className="relative mx-auto my-6 w-auto max-w-md">
              <div className="relative flex w-full flex-col overflow-hidden rounded-2xl border-0 bg-white shadow-2xl outline-none focus:outline-none">
                <div className="flex items-center justify-between border-b border-gray-100 p-5">
                  <div className="flex items-center gap-2">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-xl text-sm ${
                        selectedUser.status === "ACTIVE" ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600"
                      }`}
                    >
                      <i className={`fas ${selectedUser.status === "ACTIVE" ? "fa-lock" : "fa-unlock"}`} />
                    </div>
                    <h3 className="text-base font-bold text-gray-900">
                      {t("confirm_action", "Xác nhận thao tác")}
                    </h3>
                  </div>
                  <button
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                    onClick={() => setShowModal(false)}
                  >
                    &times;
                  </button>
                </div>
                <div className="relative flex-auto p-6">
                  <p className="text-sm leading-relaxed text-gray-600">
                    {t("confirm_lock_user_question", "Bạn có chắc chắn muốn")}
                    <span
                      className={`mx-1 font-bold ${
                        selectedUser.status === "ACTIVE" ? "text-red-600" : "text-emerald-600"
                      }`}
                    >
                      {selectedUser.status === "ACTIVE" ? t("lock_action", "Khóa") : t("unlock_action", "Mở khóa")}
                    </span>
                    {t("account", "tài khoản")} <b className="text-gray-900">{selectedUser.email}</b>?
                  </p>
                </div>
                <div className="flex items-center justify-end gap-2.5 border-t border-gray-100 bg-gray-50/50 p-4">
                  <button
                    className="cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-800"
                    type="button"
                    onClick={() => setShowModal(false)}
                  >
                    {t("cancel", "Hủy")}
                  </button>
                  <button
                    className={`${
                      selectedUser.status === "ACTIVE"
                        ? "bg-red-600 shadow-red-500/20 hover:bg-red-700"
                        : "bg-emerald-600 shadow-emerald-500/20 hover:bg-emerald-700"
                    } flex cursor-pointer items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-md transition-all`}
                    type="button"
                    onClick={handleConfirmToggle}
                  >
                    <i className={`fas ${selectedUser.status === "ACTIVE" ? "fa-lock" : "fa-unlock"} text-[10px]`} />
                    <span>{t("confirm", "Xác nhận")}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="fixed inset-0 z-40 bg-black opacity-40 backdrop-blur-xs" />
        </>
      )}

      {/* USER DETAIL MODAL */}
      {showDetailModal && (
        <>
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-x-hidden overflow-y-auto p-4 outline-none focus:outline-none">
            <div className="relative mx-auto my-6 w-full max-w-2xl">
              <div className="relative flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl border-0 bg-white shadow-2xl outline-none focus:outline-none">
                <div className="flex flex-shrink-0 items-center justify-between border-b border-gray-100 bg-gray-50/70 p-5">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-emerald-600 text-lg font-extrabold text-white shadow-md shadow-emerald-600/20">
                      {detailUser?.avatarUrl ? (
                        <img src={detailUser.avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
                      ) : (
                        (detailUser?.fullName || detailUser?.email || "U").charAt(0).toUpperCase()
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold leading-tight text-gray-900">
                          {detailUser?.fullName || detailUser?.email || t("user_detail_title", "Chi tiết Người dùng")}
                        </h3>
                        {detailUser?.status && getStatusBadge(detailUser.status)}
                      </div>
                      <p className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                        <span>
                          <i className="fas fa-envelope mr-1 text-gray-400" />
                          {detailUser?.email}
                        </span>
                        {detailUser?.phone && (
                          <span>
                            • <i className="fas fa-phone mr-1 text-gray-400" />
                            {detailUser?.phone}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  <button
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-xl text-gray-400 transition-colors hover:bg-gray-200 hover:text-gray-600"
                    onClick={() => {
                      setShowDetailModal(false);
                      setDetailUser(null);
                    }}
                  >
                    &times;
                  </button>
                </div>

                <div className="flex-1 space-y-5 overflow-y-auto p-6">
                  {loadingDetail ? (
                    <div className="py-12 text-center text-gray-400">
                      <i className="fas fa-circle-notch fa-spin mb-2 text-3xl text-emerald-600" />
                      <p className="text-xs">{t("loading_user_detail", "Đang tải toàn bộ thông tin chi tiết...")}</p>
                    </div>
                  ) : detailUser ? (
                    <>
                      <div>
                        <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-400">
                          <i className="fas fa-id-card text-emerald-600" />
                          <span>{t("account_info_section", "Thông tin Tài khoản")}</span>
                        </h4>
                        <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
                          <div className="rounded-xl border border-gray-100 bg-gray-50 p-3">
                            <span className="mb-1 block font-medium text-gray-400">{t("system_role", "Vai trò hệ thống")}</span>
                            <div>{getRoleBadge(detailUser.role)}</div>
                          </div>

                          <div className="rounded-xl border border-gray-100 bg-gray-50 p-3">
                            <span className="mb-1 block font-medium text-gray-400">{t("login_type", "Loại đăng nhập")}</span>
                            <span className="font-semibold text-gray-800">
                              {detailUser.accountType === "GOOGLE" ? (
                                <span className="inline-flex items-center gap-1 font-bold text-red-600">
                                  <i className="fab fa-google text-[10px]" /> {t("google_auth", "Google Auth")}
                                </span>
                              ) : (
                                t("standard_password", "Mật khẩu tiêu chuẩn")
                              )}
                            </span>
                          </div>

                          <div className="rounded-xl border border-gray-100 bg-gray-50 p-3">
                            <span className="mb-1 block font-medium text-gray-400">{t("login_sessions", "Phiên đăng nhập")}</span>
                            <span className="font-semibold text-gray-800">
                              {t("active_sessions_count", {
                                count: detailUser.refreshTokenCount || 0,
                                defaultValue: `${detailUser.refreshTokenCount || 0} phiên active`,
                              })}
                            </span>
                          </div>

                          <div className="rounded-xl border border-gray-100 bg-gray-50 p-3 sm:col-span-2">
                            <span className="mb-1 block font-medium text-gray-400">{t("user_uuid", "User ID")}</span>
                            <span className="break-all font-mono text-xs text-gray-700">{detailUser.id}</span>
                          </div>

                          <div className="rounded-xl border border-gray-100 bg-gray-50 p-3">
                            <span className="mb-1 block font-medium text-gray-400">{t("registered_date", "Ngày đăng ký")}</span>
                            <span className="font-medium text-gray-700">{formatDate(detailUser.createdAt)}</span>
                          </div>
                        </div>
                      </div>

                      {isCandidate && (
                        <div className="border-t border-gray-100 pt-4">
                          <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-400">
                            <i className="fas fa-user-graduate text-emerald-600" />
                            <span>{t("candidate_profile_section", "Hồ sơ Ứng viên")}</span>
                          </h4>
                          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                            {detailUser.candidateProfile?.headline && (
                              <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-3 sm:col-span-2">
                                <span className="mb-1 block font-bold text-emerald-700">{t("candidate_headline", "Chuyên môn / Tiêu đề hồ sơ:")}</span>
                                <span className="font-semibold text-gray-800">{detailUser.candidateProfile.headline}</span>
                              </div>
                            )}

                            <div className="rounded-xl border border-gray-100 bg-gray-50 p-3">
                              <span className="mb-1 block font-medium text-gray-400">{t("work_experience", "Kinh nghiệm làm việc:")}</span>
                              <span className="font-bold text-gray-800">
                                {detailUser.candidateProfile?.experienceYears
                                  ? t("user_tables_036", "{{v0}} năm", { v0: detailUser.candidateProfile.experienceYears })
                                  : t("not_updated", "Chưa cập nhật")}
                              </span>
                            </div>

                            <div className="rounded-xl border border-gray-100 bg-gray-50 p-3">
                              <span className="mb-1 block font-medium text-gray-400">{t("job_search_status", "Trạng thái tìm việc:")}</span>
                              <span className={`font-semibold ${detailUser.candidateProfile?.openToWork ? "text-emerald-600" : "text-gray-500"}`}>
                                {detailUser.candidateProfile?.openToWork ? t("user_tables_037", "✓ Đang sẵn sàng nhận việc") : t("user_tables_038", "Tạm dừng tìm việc")}
                              </span>
                            </div>

                            {detailUser.address && (
                              <div className="rounded-xl border border-gray-100 bg-gray-50 p-3 sm:col-span-2">
                                <span className="mb-1 block font-medium text-gray-400">{t("address_label", "Địa chỉ:")}</span>
                                <span className="font-semibold text-gray-800">{detailUser.address}</span>
                              </div>
                            )}

                            {(detailUser.candidateProfile?.summary || detailUser.bio) && (
                              <div className="rounded-xl border border-gray-100 bg-gray-50 p-3 sm:col-span-2">
                                <span className="mb-1 block font-medium text-gray-400">{t("bio_label", "Giới thiệu bản thân:")}</span>
                                <p className="leading-relaxed text-gray-700">{detailUser.candidateProfile?.summary || detailUser.bio}</p>
                              </div>
                            )}

                            {detailUser.candidateProfile?.cvUrl && (
                              <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50 p-3 sm:col-span-2">
                                <div>
                                  <span className="mb-0.5 block font-medium text-gray-400">{t("attached_cv", "File CV đính kèm:")}</span>
                                  <span className="block max-w-xs truncate font-medium text-gray-700">{detailUser.candidateProfile.cvUrl}</span>
                                </div>
                                <a
                                  href={safeUrl(detailUser.candidateProfile.cvUrl)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-emerald-700"
                                >
                                  <i className="fas fa-file-pdf" />
                                  <span>{t("view_cv", "Xem CV")}</span>
                                </a>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {isEmployer && (
                        <div className="space-y-4 border-t border-gray-100 pt-4">
                          <div>
                            <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-400">
                              <i className="fas fa-user-tie text-blue-600" />
                              <span>{t("employer_info_section", "Thông tin Nhà tuyển dụng")}</span>
                            </h4>
                            <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                              <div className="rounded-xl border border-gray-100 bg-gray-50 p-3">
                                <span className="mb-1 block font-medium text-gray-400">{t("representative_position", "Chức vụ đại diện:")}</span>
                                <span className="font-bold text-gray-800">{detailUser.employerProfile?.position || t("user_tables_039", "HR / Tuyển dụng")}</span>
                              </div>
                              <div className="rounded-xl border border-gray-100 bg-gray-50 p-3">
                                <span className="mb-1 block font-medium text-gray-400">{t("company_permissions", "Quyền hạn trong công ty:")}</span>
                                <span className="font-semibold text-blue-700">
                                  {detailUser.employerProfile?.admin ? t("user_tables_040", "★ Quản trị viên công ty (Admin)") : t("user_tables_041", "Thành viên nhân sự (HR)")}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-3 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-4">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border border-blue-200 bg-white p-1 shadow-xs">
                                  {detailUser.company?.logoUrl ? (
                                    <img src={detailUser.company.logoUrl} alt="Logo" className="h-full w-full object-contain" />
                                  ) : (
                                    <i className="fas fa-building text-xl text-blue-500" />
                                  )}
                                </div>
                                <div>
                                  <h5 className="text-sm font-extrabold text-gray-900">
                                    {detailUser.company?.name || detailUser.companyName || t("user_tables_042", "Chưa liên kết công ty")}
                                  </h5>
                                  <span className="text-xs font-semibold text-blue-600">{detailUser.company?.industry || t("user_tables_043", "Công nghệ thông tin")}</span>
                                </div>
                              </div>

                              {detailUser.company?.verificationStatus && (
                                <span
                                  className={`rounded-lg px-2.5 py-1 text-xs font-bold uppercase ${
                                    detailUser.company.verificationStatus === "VERIFIED"
                                      ? "border border-emerald-200 bg-emerald-100 text-emerald-800"
                                      : "border border-amber-200 bg-amber-100 text-amber-800"
                                  }`}
                                >
                                  {detailUser.company.verificationStatus === "VERIFIED" ? t("user_tables_044", "✓ Đã xác thực") : t("user_tables_045", "Chờ xác thực")}
                                </span>
                              )}
                            </div>

                            {detailUser.company && (
                              <div className="grid grid-cols-1 gap-2.5 border-t border-blue-100/80 pt-2 text-xs sm:grid-cols-2">
                                <div>
                                  <span className="block text-xs text-gray-400">{t("user_tables_046", "Quy mô công ty:")}</span>
                                  <span className="font-semibold text-gray-800">{detailUser.company.companySize || t("user_tables_047", "Chưa cập nhật")}</span>
                                </div>
                                <div>
                                  <span className="block text-xs text-gray-400">Trang web:</span>
                                  {detailUser.company.websiteUrl ? (
                                    <a
                                      href={detailUser.company.websiteUrl.startsWith("http") ? detailUser.company.websiteUrl : `https://${detailUser.company.websiteUrl}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="flex items-center gap-1 truncate font-semibold text-blue-600 hover:underline"
                                    >
                                      <span>{detailUser.company.websiteUrl}</span>
                                      <i className="fas fa-external-link-alt text-[10px]" />
                                    </a>
                                  ) : (
                                    <span className="text-gray-500">-</span>
                                  )}
                                </div>
                                <div className="sm:col-span-2">
                                  <span className="block text-xs text-gray-400">{t("user_tables_048", "Địa chỉ trụ sở:")}</span>
                                  <span className="font-semibold text-gray-800">{detailUser.company.address || detailUser.address || t("user_tables_047", "Chưa cập nhật")}</span>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </>
                  ) : null}
                </div>

                <div className="flex flex-shrink-0 items-center justify-between border-t border-gray-100 bg-gray-50/50 p-4">
                  {detailUser && detailUser.role !== "ADMIN" ? (
                    <button
                      type="button"
                      onClick={() => {
                        setShowDetailModal(false);
                        handleRequestToggle(detailUser);
                      }}
                      className={`${
                        detailUser.status === "ACTIVE" ? "text-red-600 hover:bg-red-50" : "text-emerald-600 hover:bg-emerald-50"
                      } inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors`}
                    >
                      <i className={`fas ${detailUser.status === "ACTIVE" ? "fa-lock" : "fa-unlock"} text-[10px]`} />
                      <span>{detailUser.status === "ACTIVE" ? t("user_tables_049", "Khóa tài khoản") : t("user_tables_050", "Mở khóa tài khoản")}</span>
                    </button>
                  ) : (
                    <div />
                  )}

                  <button
                    className="cursor-pointer rounded-xl bg-gray-800 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-gray-900"
                    type="button"
                    onClick={() => {
                      setShowDetailModal(false);
                      setDetailUser(null);
                    }}
                  >
                    {t("close", "Đóng")}
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="fixed inset-0 z-40 bg-black opacity-40 backdrop-blur-xs" />
        </>
      )}

      {/* COMPACT TOOLBAR */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-white px-5 py-3.5">
        <div className="flex flex-1 flex-wrap items-center gap-2.5 min-w-[260px]">
          <div className="relative w-full sm:w-64">
            <i className="fas fa-search pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t("user_tables_051", "Tìm email...")}
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-7 text-xs font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                title={t("user_tables_052", "Xóa")}
              >
                <i className="fas fa-times text-xs" />
              </button>
            )}
          </div>

          <select
            className="h-9 cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="">{t("all_roles", "Tất cả vai trò")}</option>
            <option value="CANDIDATE">{t("candidate", "Ứng viên")}</option>
            <option value="EMPLOYER">{t("employer", "Nhà tuyển dụng")}</option>
            <option value="ADMIN">{t("admin", "Quản trị viên")}</option>
          </select>

          <select
            className="h-9 cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">{t("all_statuses", "Tất cả trạng thái")}</option>
            <option value="ACTIVE">{t("active", "Hoạt động")}</option>
            <option value="BANNED">{t("banned", "Đã khóa")}</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              title={t("user_tables_053", "Đặt lại bộ lọc")}
            >
              <i className="fas fa-rotate-left text-[10px]" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowCreateEmployer(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-bold text-white shadow-2xs transition hover:bg-emerald-700"
        >
          <i className="fas fa-user-plus text-[11px]" />
          <span>{t("user_tables_054", "Tạo NTD")}</span>
        </button>
      </div>

      {/* TABLE CONTENT */}
      <div className="block w-full overflow-x-auto">
        <table className="w-full border-collapse bg-transparent text-left">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/90">
              <SortableTh label="ID" field="id" sortBy={sortBy} sortDir={sortDir} onSort={handleSort} className="w-20" />
              <SortableTh label="Email" field="email" sortBy={sortBy} sortDir={sortDir} onSort={handleSort} />
              <SortableTh label={t("account_type", "Loại TK")} field="accountType" sortBy={sortBy} sortDir={sortDir} onSort={handleSort} />
              <SortableTh label={t("role", "Vai trò")} field="role" sortBy={sortBy} sortDir={sortDir} onSort={handleSort} />
              <SortableTh label={t("profile_status", "Trạng thái")} field="status" sortBy={sortBy} sortDir={sortDir} onSort={handleSort} />
              <SortableTh label={t("user_tables_055", "Ngày tạo")} field="createdAt" sortBy={sortBy} sortDir={sortDir} onSort={handleSort} />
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
                  <p className="text-xs font-medium">{t("loading", "Đang tải danh sách người dùng...")}</p>
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-14 text-center text-slate-400">
                  <i className="fas fa-user-slash mb-2 text-2xl text-slate-300" />
                  <p className="text-xs font-medium">{t("no_users_found", "Không tìm thấy người dùng nào phù hợp")}</p>
                </td>
              </tr>
            ) : (
              users.map((user) => {
                const isAdmin = user.role === "SUPER_ADMIN" || user.role === "SYSTEM_ADMIN" || user.role === "ADMIN";
                const initial = (user.email || "U").charAt(0).toUpperCase();

                return (
                  <tr key={user.id} className="transition-colors hover:bg-emerald-50/30">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-600">
                        #{user.id}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 text-xs font-extrabold text-slate-700">
                          {initial}
                        </div>
                        <span className="text-xs font-bold text-slate-900">{user.email}</span>
                      </div>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      {user.accountType === "GOOGLE" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-red-200/80 bg-red-50 px-2.5 py-1 text-xs font-bold text-red-600">
                          <i className="fab fa-google text-[10px]" /> Google
                        </span>
                      ) : (
                        <span className="rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                          {t("default_account", "Mặc định")}
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">{getRoleBadge(user.role)}</td>

                    <td className="px-5 py-3.5 whitespace-nowrap">{getStatusBadge(user.status)}</td>

                    <td className="px-5 py-3.5 whitespace-nowrap text-xs font-medium text-slate-500">
                      {formatDate(user.createdAt)}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleViewDetail(user)}
                          title={t("user_tables_056", "Xem chi tiết người dùng")}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600 shadow-2xs transition-all hover:bg-blue-100 hover:text-blue-700"
                        >
                          <i className="fas fa-eye text-xs" />
                        </button>

                        {!isAdmin ? (
                          <button
                            type="button"
                            onClick={() => handleRequestToggle(user)}
                            className={`${
                              user.status === "ACTIVE"
                                ? "border border-red-200 bg-red-50 text-red-700 hover:border-transparent hover:bg-red-600 hover:text-white"
                                : "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-transparent hover:bg-emerald-600 hover:text-white"
                            } inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all`}
                          >
                            <i className={`fas ${user.status === "ACTIVE" ? "fa-lock" : "fa-unlock"} text-[10px]`} />
                            <span>{user.status === "ACTIVE" ? t("lock", "Khóa") : t("unlock", "Mở khóa")}</span>
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2 text-xs font-semibold text-slate-400">
                            <i className="fas fa-user-shield text-slate-400" />
                            <span>{t("user_tables_057", "Bảo vệ")}</span>
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <AdminPagination
        page={pagination.page + 1}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalItems}
        visibleCount={users.length}
        pageSize={pageSize}
        onPageChange={(nextPage) => fetchUsers(nextPage - 1)}
        onPageSizeChange={(newSize) => setPageSize(newSize)}
      />
    </div>
  );
}
