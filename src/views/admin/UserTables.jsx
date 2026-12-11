import React, { useState, useEffect } from "react";
import apiClient from "../../services/apiClient";
import jobService from "../../services/jobService";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useTranslation } from "react-i18next";
import { safeUrl } from "utils/safeUrl";

export default function UserTables() {
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ page: 0, totalPages: 0, totalElements: 0 });
  
  // Filter state
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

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
    companySize: ""
  });

  const fetchUsers = async (page = 0) => {
    setLoading(true);
    try {
      const response = await apiClient.get("/auth/v1/admin/users", {
        params: {
          page: page,
          size: 10,
          role: roleFilter || null,
          status: statusFilter || null
        }
      });

      if (response.data.success) {
        setUsers(response.data.data.items || []);
        setPagination({
          page: response.data.data.page || 0,
          totalPages: response.data.data.totalPages || 0,
          totalElements: response.data.data.totalElements || (response.data.data.items || []).length
        });
      }
    } catch (error) {
      console.error("Lỗi tải danh sách người dùng:", error);
      toast.error(t('fetch_users_error', 'Lỗi khi tải danh sách người dùng'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleFilter, statusFilter]);

  useEffect(() => {
    const loadIndustries = async () => {
      try {
        const result = await jobService.getIndustries();
        const items = Array.isArray(result) ? result : result?.list || result?.items || [];
        setIndustries(items);
      } catch (error) {
        console.error("Không thể tải danh sách lĩnh vực:", error);
        toast.error("Không thể tải danh sách lĩnh vực công ty.");
      }
    };

    loadIndustries();
  }, []);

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
        status: newStatus 
      });
      
      fetchUsers(pagination.page);
      
      if (detailUser && detailUser.id === selectedUser.id) {
        setDetailUser({ ...detailUser, status: newStatus });
      }

      if (newStatus === "ACTIVE") {
        toast.success(t('unlock_success', { email: selectedUser.email, defaultValue: `Đã mở khóa tài khoản ${selectedUser.email} thành công!` }));
      } else {
        toast.success(t('lock_success', { email: selectedUser.email, defaultValue: `Đã khóa tài khoản ${selectedUser.email} thành công!` }));
      }

    } catch (error) {
      const msg = error.response?.data?.message || t('error', 'Có lỗi xảy ra');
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
      if (companyLogoFile) {
        const uploadData = new FormData();
        uploadData.append("file", companyLogoFile);
        const uploadResponse = await apiClient.post("/profile/internal/companies/logo-upload", uploadData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        logoUrl = uploadResponse.data?.data || "";
      }

      await apiClient.post("/auth/v1/admin/users/employers", {
        ...employerForm,
        companyLogoUrl: logoUrl
      });
      toast.success("Đã tạo tài khoản nhà tuyển dụng và hồ sơ employer.");
      setShowCreateEmployer(false);
      setEmployerForm({ email: "", password: "", fullName: "", phone: "", companyName: "", companyTaxCode: "", companyIndustry: "", companyDescription: "", companyLogoUrl: "", companyWebsiteUrl: "", companyAddress: "", companySize: "" });
      setCompanyLogoFile(null);
      setCompanyLogoPreview("");
      fetchUsers(pagination.page);
    } catch (error) {
      toast.error(error.response?.data?.message || "Không thể tạo tài khoản nhà tuyển dụng.");
    } finally {
      setCreatingEmployer(false);
    }
  };

  const getRoleBadge = (role) => {
    const r = role?.toUpperCase();
    if (r === "EMPLOYER") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/60">
          <i className="fas fa-building text-[10px] text-blue-500"></i>
          {t('employer', 'Nhà tuyển dụng')}
        </span>
      );
    }
    if (r === "SUPER_ADMIN" || r === "SYSTEM_ADMIN" || r === "ADMIN") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200/60">
          <i className="fas fa-shield-alt text-[10px] text-purple-500"></i>
          {t('super_admin', 'Super Admin')}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
        <i className="fas fa-user-graduate text-[10px] text-emerald-500"></i>
        {t('candidate', 'Ứng viên')}
      </span>
    );
  };

  const getStatusBadge = (status) => {
    if (status === "ACTIVE") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          {t('active', 'Hoạt động')}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200">
        <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
        {t('banned', 'Đã khóa')}
      </span>
    );
  };

  const isCandidate = detailUser?.role === "CANDIDATE" || detailUser?.role === "STUDENT";
  const isEmployer = detailUser?.role === "EMPLOYER";

  return (
    <div className="relative flex flex-col min-w-0 break-words w-full mb-6 shadow-sm rounded-2xl bg-white border border-gray-200/80 overflow-hidden">
      
      <ToastContainer position="top-right" autoClose={3000} />

      {showCreateEmployer && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-4 max-h-[calc(100vh-2rem)] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <div>
                <h3 className="text-base font-extrabold text-gray-900">Tạo tài khoản nhà tuyển dụng</h3>
                <p className="mt-1 text-xs text-gray-500">Chỉ admin hệ thống được tạo tài khoản employer.</p>
              </div>
              <button type="button" onClick={() => setShowCreateEmployer(false)} className="flex h-8 w-8 items-center justify-center rounded-lg text-lg text-gray-400 hover:bg-gray-100">&times;</button>
            </div>
            <form onSubmit={handleCreateEmployer} className="grid grid-cols-1 gap-4 p-6 md:grid-cols-2">
              <div className="grid grid-cols-1 gap-4 md:col-span-2 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">Họ và tên người đại diện *</label>
                <input required value={employerForm.fullName} onChange={(e) => setEmployerForm({ ...employerForm, fullName: e.target.value })} placeholder="Ví dụ: Nguyễn Văn A" className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white" />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-gray-700">Email đăng nhập *</label>
                  <input type="email" required value={employerForm.email} onChange={(e) => setEmployerForm({ ...employerForm, email: e.target.value })} placeholder="hr@company.com" className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-gray-700">Mật khẩu tạm thời *</label>
                  <input type="password" required minLength={8} value={employerForm.password} onChange={(e) => setEmployerForm({ ...employerForm, password: e.target.value })} placeholder="Tối thiểu 8 ký tự" className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white" />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">Số điện thoại</label>
                <input value={employerForm.phone} onChange={(e) => setEmployerForm({ ...employerForm, phone: e.target.value })} placeholder="Nhập số điện thoại" className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white" />
              </div>
              </div>
              <div className="border-t border-gray-100 pt-4 md:col-span-2">
                <h4 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-gray-900">
                  <i className="fas fa-building text-emerald-600" /> Thông tin công ty
                </h4>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-gray-700">Tên công ty *</label>
                    <input required value={employerForm.companyName} onChange={(e) => setEmployerForm({ ...employerForm, companyName: e.target.value })} placeholder="Ví dụ: Công ty TNHH Công nghệ ViecHub" className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-gray-700">Mã số thuế</label>
                    <input value={employerForm.companyTaxCode} onChange={(e) => setEmployerForm({ ...employerForm, companyTaxCode: e.target.value })} placeholder="Nhập mã số thuế công ty" className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white" />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-gray-700">Lĩnh vực</label>
                    <select required value={employerForm.companyIndustry} onChange={(e) => setEmployerForm({ ...employerForm, companyIndustry: e.target.value })} className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white">
                      <option value="">Chọn lĩnh vực</option>
                      {industries.map((industry) => (
                        <option key={industry.id || industry.slug || industry.name} value={industry.name}>{industry.name}</option>
                      ))}
                    </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-gray-700">Quy mô công ty</label>
                      <select value={employerForm.companySize} onChange={(e) => setEmployerForm({ ...employerForm, companySize: e.target.value })} className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white">
                        <option value="">Chọn quy mô</option>
                        <option value="1-10 nhân sự">1-10 nhân sự</option>
                        <option value="11-50 nhân sự">11-50 nhân sự</option>
                        <option value="51-200 nhân sự">51-200 nhân sự</option>
                        <option value="201-500 nhân sự">201-500 nhân sự</option>
                        <option value="500+ nhân sự">500+ nhân sự</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-gray-700">Logo công ty</label>
                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/50 px-3 py-2.5 transition hover:border-emerald-500 hover:bg-emerald-50">
                      <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg bg-white text-emerald-600 shadow-sm">
                        {companyLogoPreview ? <img src={companyLogoPreview} alt="Logo preview" className="h-full w-full object-contain" /> : <i className="fas fa-cloud-arrow-up" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-bold text-gray-700">{companyLogoFile?.name || "Chọn ảnh logo công ty"}</span>
                        <span className="block text-[11px] text-gray-500">PNG, JPG hoặc WEBP</span>
                      </span>
                      <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setCompanyLogoFile(file);
                        setCompanyLogoPreview(URL.createObjectURL(file));
                      }} />
                    </label>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-gray-700">Website</label>
                    <input type="url" value={employerForm.companyWebsiteUrl} onChange={(e) => setEmployerForm({ ...employerForm, companyWebsiteUrl: e.target.value })} placeholder="https://congty.vn" className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-gray-700">Địa chỉ trụ sở</label>
                    <input value={employerForm.companyAddress} onChange={(e) => setEmployerForm({ ...employerForm, companyAddress: e.target.value })} placeholder="Địa chỉ công ty" className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-gray-700">Giới thiệu công ty</label>
                    <textarea rows={3} value={employerForm.companyDescription} onChange={(e) => setEmployerForm({ ...employerForm, companyDescription: e.target.value })} placeholder="Mô tả ngắn về công ty, sản phẩm hoặc môi trường làm việc" className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white" />
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2 border-t border-gray-100 pt-4 md:col-span-2">
                <button type="button" onClick={() => setShowCreateEmployer(false)} className="rounded-xl bg-gray-100 px-4 py-2 text-sm font-bold text-gray-700 hover:bg-gray-200">Hủy</button>
                <button type="submit" disabled={creatingEmployer} className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60">
                  {creatingEmployer ? "Đang tạo..." : "Tạo tài khoản"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- CONFIRMATION MODAL --- */}
      {showModal && selectedUser && (
        <>
          <div className="justify-center items-center flex overflow-x-hidden overflow-y-auto fixed inset-0 z-50 outline-none focus:outline-none p-4">
            <div className="relative w-auto my-6 mx-auto max-w-md">
              <div className="border-0 rounded-2xl shadow-2xl relative flex flex-col w-full bg-white outline-none focus:outline-none overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm ${
                      selectedUser.status === "ACTIVE" ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600"
                    }`}>
                      <i className={`fas ${selectedUser.status === "ACTIVE" ? "fa-lock" : "fa-unlock"}`}></i>
                    </div>
                    <h3 className="text-base font-bold text-gray-900">
                      {t('confirm_action', 'Xác nhận thao tác')}
                    </h3>
                  </div>
                  <button
                    className="w-7 h-7 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600 text-lg transition-colors cursor-pointer"
                    onClick={() => setShowModal(false)}
                  >
                    ×
                  </button>
                </div>
                {/* Body */}
                <div className="relative p-6 flex-auto">
                  <p className="text-gray-600 text-sm leading-relaxed">
                    {t('confirm_lock_user_question', 'Bạn có chắc chắn muốn')}
                    <span className={`font-bold mx-1 ${selectedUser.status === "ACTIVE" ? "text-red-600" : "text-emerald-600"}`}>
                      {selectedUser.status === "ACTIVE" ? t('lock_action', 'Khóa') : t('unlock_action', 'Mở khóa')}
                    </span>
                    {t('account', 'tài khoản')} <b className="text-gray-900">{selectedUser.email}</b>?
                  </p>
                </div>
                {/* Footer */}
                <div className="flex items-center justify-end p-4 border-t border-gray-100 gap-2.5 bg-gray-50/50">
                  <button
                    className="text-gray-600 hover:text-gray-800 font-semibold px-4 py-2 text-xs rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
                    type="button"
                    onClick={() => setShowModal(false)}
                  >
                    {t('cancel', 'Hủy')}
                  </button>
                  <button
                    className={`${
                      selectedUser.status === "ACTIVE" ? "bg-red-600 hover:bg-red-700 shadow-red-500/20" : "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20"
                    } text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5`}
                    type="button"
                    onClick={handleConfirmToggle}
                  >
                    <i className={`fas ${selectedUser.status === "ACTIVE" ? "fa-lock" : "fa-unlock"} text-[10px]`}></i>
                    <span>{t('confirm', 'Xác nhận')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="opacity-40 fixed inset-0 z-40 bg-black backdrop-blur-xs"></div>
        </>
      )}

      {/* --- ENHANCED ROLE-SPECIFIC USER DETAIL MODAL --- */}
      {showDetailModal && (
        <>
          <div className="justify-center items-center flex overflow-x-hidden overflow-y-auto fixed inset-0 z-50 outline-none focus:outline-none p-4">
            <div className="relative w-full my-6 mx-auto max-w-2xl">
              <div className="border-0 rounded-2xl shadow-2xl relative flex flex-col w-full bg-white outline-none focus:outline-none overflow-hidden max-h-[90vh]">
                {/* Modal Header */}
                <div className="flex items-center justify-between p-5 border-b border-gray-100 bg-gray-50/70 flex-shrink-0">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white font-extrabold flex items-center justify-center text-lg shadow-md shadow-emerald-600/20 overflow-hidden flex-shrink-0">
                      {detailUser?.avatarUrl ? (
                        <img src={detailUser.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        (detailUser?.fullName || detailUser?.email || "U").charAt(0).toUpperCase()
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-gray-900 leading-tight">
                          {detailUser?.fullName || detailUser?.email || t('user_detail_title', 'Chi tiết Người dùng')}
                        </h3>
                        {detailUser?.status && getStatusBadge(detailUser.status)}
                      </div>
                      <p className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                        <span><i className="fas fa-envelope text-gray-400 mr-1"></i>{detailUser?.email}</span>
                        {detailUser?.phone && (
                          <span>• <i className="fas fa-phone text-gray-400 mr-1"></i>{detailUser?.phone}</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <button
                    className="w-8 h-8 rounded-lg hover:bg-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600 text-xl transition-colors cursor-pointer"
                    onClick={() => {
                      setShowDetailModal(false);
                      setDetailUser(null);
                    }}
                  >
                    ×
                  </button>
                </div>

                {/* Modal Body - Scrollable */}
                <div className="p-6 overflow-y-auto space-y-5 flex-1">
                  {loadingDetail ? (
                    <div className="py-12 text-center text-gray-400">
                      <i className="fas fa-circle-notch fa-spin text-3xl text-emerald-600 mb-2"></i>
                      <p className="text-xs">{t('loading_user_detail', 'Đang tải toàn bộ thông tin chi tiết...')}</p>
                    </div>
                  ) : detailUser ? (
                    <>
                      {/* 1. Account Base Info Grid */}
                      <div>
                        <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                          <i className="fas fa-id-card text-emerald-600"></i>
                          <span>{t('account_info_section', 'Thông tin Tài khoản')}</span>
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                          <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                            <span className="text-gray-400 block font-medium mb-1">{t('system_role', 'Vai trò hệ thống')}</span>
                            <div>{getRoleBadge(detailUser.role)}</div>
                          </div>

                          <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                            <span className="text-gray-400 block font-medium mb-1">{t('login_type', 'Loại đăng nhập')}</span>
                            <span className="font-semibold text-gray-800">
                              {detailUser.accountType === "GOOGLE" ? (
                                <span className="text-red-600 inline-flex items-center gap-1 font-bold">
                                  <i className="fab fa-google text-[10px]"></i> {t('google_auth', 'Google Auth')}
                                </span>
                              ) : t('standard_password', 'Mật khẩu tiêu chuẩn')}
                            </span>
                          </div>

                          <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                            <span className="text-gray-400 block font-medium mb-1">{t('login_sessions', 'Phiên đăng nhập')}</span>
                            <span className="font-semibold text-gray-800">
                              {t('active_sessions_count', { count: detailUser.refreshTokenCount || 0, defaultValue: `${detailUser.refreshTokenCount || 0} phiên active` })}
                            </span>
                          </div>

                          <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 sm:col-span-2">
                            <span className="text-gray-400 block font-medium mb-1">{t('user_uuid', 'User UUID')}</span>
                            <span className="font-mono text-gray-700 text-[11px] break-all">{detailUser.id}</span>
                          </div>

                          <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                            <span className="text-gray-400 block font-medium mb-1">{t('registered_date', 'Ngày đăng ký')}</span>
                            <span className="font-medium text-gray-700">
                              {detailUser.createdAt ? new Date(detailUser.createdAt).toLocaleDateString("vi-VN") : "-"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* 2A. CANDIDATE PROFILE DETAILS */}
                      {isCandidate && (
                        <div className="border-t border-gray-100 pt-4">
                          <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                            <i className="fas fa-user-graduate text-emerald-600"></i>
                            <span>{t('candidate_profile_section', 'Hồ sơ Ứng viên')}</span>
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            {detailUser.candidateProfile?.headline && (
                              <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-100 sm:col-span-2">
                                <span className="text-emerald-700 block font-bold mb-1">{t('candidate_headline', 'Chuyên môn / Tiêu đề hồ sơ:')}</span>
                                <span className="font-semibold text-gray-800">{detailUser.candidateProfile.headline}</span>
                              </div>
                            )}

                            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                              <span className="text-gray-400 block font-medium mb-1">{t('work_experience', 'Kinh nghiệm làm việc:')}</span>
                              <span className="font-bold text-gray-800">
                                {detailUser.candidateProfile?.experienceYears 
                                  ? t('years_count', { count: detailUser.candidateProfile.experienceYears, defaultValue: `${detailUser.candidateProfile.experienceYears} năm` }) 
                                  : t('not_updated', 'Chưa cập nhật')}
                              </span>
                            </div>

                            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                              <span className="text-gray-400 block font-medium mb-1">{t('job_search_status', 'Trạng thái tìm việc:')}</span>
                              <span className={`font-semibold ${detailUser.candidateProfile?.openToWork ? "text-emerald-600" : "text-gray-500"}`}>
                                {detailUser.candidateProfile?.openToWork ? t('ready_to_work', '✓ Đang sẵn sàng nhận việc') : t('pause_job_search', 'Tạm dừng tìm việc')}
                              </span>
                            </div>

                            {detailUser.address && (
                              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 sm:col-span-2">
                                <span className="text-gray-400 block font-medium mb-1">{t('address_label', 'Địa chỉ:')}</span>
                                <span className="font-semibold text-gray-800">{detailUser.address}</span>
                              </div>
                            )}

                            {(detailUser.candidateProfile?.summary || detailUser.bio) && (
                              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 sm:col-span-2">
                                <span className="text-gray-400 block font-medium mb-1">{t('bio_label', 'Giới thiệu bản thân:')}</span>
                                <p className="text-gray-700 leading-relaxed">{detailUser.candidateProfile?.summary || detailUser.bio}</p>
                              </div>
                            )}

                            {detailUser.candidateProfile?.cvUrl && (
                              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 sm:col-span-2 flex items-center justify-between">
                                <div>
                                  <span className="text-gray-400 block font-medium mb-0.5">{t('attached_cv', 'File CV đính kèm:')}</span>
                                  <span className="font-medium text-gray-700 truncate max-w-xs block">{detailUser.candidateProfile.cvUrl}</span>
                                </div>
                                <a 
                                  href={safeUrl(detailUser.candidateProfile.cvUrl)} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3.5 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
                                >
                                  <i className="fas fa-file-pdf"></i>
                                  <span>{t('view_cv', 'Xem CV')}</span>
                                </a>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* 2B. EMPLOYER & COMPANY PROFILE DETAILS */}
                      {isEmployer && (
                        <div className="border-t border-gray-100 pt-4 space-y-4">
                          {/* Employer Position & Role */}
                          <div>
                            <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                              <i className="fas fa-user-tie text-blue-600"></i>
                              <span>{t('employer_info_section', 'Thông tin Nhà tuyển dụng')}</span>
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                                <span className="text-gray-400 block font-medium mb-1">{t('representative_position', 'Chức vụ đại diện:')}</span>
                                <span className="font-bold text-gray-800">{detailUser.employerProfile?.position || t('hr_recruitment', 'HR / Tuyển dụng')}</span>
                              </div>

                              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                                <span className="text-gray-400 block font-medium mb-1">{t('company_permissions', 'Quyền hạn trong công ty:')}</span>
                                <span className="font-semibold text-blue-700">
                                  {detailUser.employerProfile?.admin ? t('company_admin', '★ Quản trị viên công ty (Admin)') : t('hr_member', 'Thành viên nhân sự (HR)')}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Company Details Card */}
                          <div className="bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-4 rounded-2xl border border-blue-100 space-y-3">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-white border border-blue-200 p-1 flex items-center justify-center shadow-xs overflow-hidden">
                                  {detailUser.company?.logoUrl ? (
                                    <img src={detailUser.company.logoUrl} alt="Logo" className="w-full h-full object-contain" />
                                  ) : (
                                    <i className="fas fa-building text-blue-500 text-xl"></i>
                                  )}
                                </div>
                                <div>
                                  <h5 className="text-sm font-extrabold text-gray-900">
                                    {detailUser.company?.name || detailUser.companyName || t('unlinked_company', 'Chưa liên kết công ty')}
                                  </h5>
                                  <span className="text-xs text-blue-600 font-semibold">{detailUser.company?.industry || t('it_industry', 'Công nghệ thông tin')}</span>
                                </div>
                              </div>

                              {detailUser.company?.verificationStatus && (
                                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase ${
                                  detailUser.company.verificationStatus === "VERIFIED"
                                    ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                    : "bg-amber-100 text-amber-800 border border-amber-200"
                                }`}>
                                  {detailUser.company.verificationStatus === "VERIFIED" ? t('verified_status', '✓ Đã xác thực') : t('pending_verification_status', 'Chờ xác thực')}
                                </span>
                              )}
                            </div>

                            {detailUser.company && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs pt-2 border-t border-blue-100/80">
                                <div>
                                  <span className="text-gray-400 block text-[11px]">{t('company_size_label', 'Quy mô công ty:')}</span>
                                  <span className="font-semibold text-gray-800">{detailUser.company.companySize || t('not_updated', 'Chưa cập nhật')}</span>
                                </div>

                                <div>
                                  <span className="text-gray-400 block text-[11px]">{t('website_label', 'Trang web:')}</span>
                                  {detailUser.company.websiteUrl ? (
                                    <a 
                                      href={detailUser.company.websiteUrl.startsWith("http") ? detailUser.company.websiteUrl : `https://${detailUser.company.websiteUrl}`} 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="text-blue-600 hover:underline font-semibold flex items-center gap-1 truncate"
                                    >
                                      <span>{detailUser.company.websiteUrl}</span>
                                      <i className="fas fa-external-link-alt text-[10px]"></i>
                                    </a>
                                  ) : <span className="text-gray-500">-</span>}
                                </div>

                                <div className="sm:col-span-2">
                                  <span className="text-gray-400 block text-[11px]">{t('headquarters_address', 'Địa chỉ trụ sở:')}</span>
                                  <span className="font-semibold text-gray-800">{detailUser.company.address || detailUser.address || t('not_updated', 'Chưa cập nhật')}</span>
                                </div>

                                {detailUser.company.description && (
                                  <div className="sm:col-span-2">
                                    <span className="text-gray-400 block text-[11px]">{t('company_description_label', 'Giới thiệu doanh nghiệp:')}</span>
                                    <p className="text-gray-700 text-xs leading-relaxed mt-0.5">{detailUser.company.description}</p>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </>
                  ) : null}
                </div>

                {/* Modal Footer */}
                <div className="flex items-center justify-between p-4 border-t border-gray-100 bg-gray-50/50 flex-shrink-0">
                  {detailUser && detailUser.role !== "ADMIN" ? (
                    <button
                      type="button"
                      onClick={() => {
                        setShowDetailModal(false);
                        handleRequestToggle(detailUser);
                      }}
                      className={`${
                        detailUser.status === "ACTIVE" ? "text-red-600 hover:bg-red-50" : "text-emerald-600 hover:bg-emerald-50"
                      } text-xs font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer inline-flex items-center gap-1.5`}
                    >
                      <i className={`fas ${detailUser.status === "ACTIVE" ? "fa-lock" : "fa-unlock"} text-[10px]`}></i>
                      <span>{detailUser.status === "ACTIVE" ? t('lock_account_btn', 'Khóa tài khoản') : t('unlock_account_btn', 'Mở khóa tài khoản')}</span>
                    </button>
                  ) : <div />}

                  <button
                    className="bg-gray-800 hover:bg-gray-900 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-sm transition-all cursor-pointer"
                    type="button"
                    onClick={() => {
                      setShowDetailModal(false);
                      setDetailUser(null);
                    }}
                  >
                    {t('close', 'Đóng')}
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="opacity-40 fixed inset-0 z-40 bg-black backdrop-blur-xs"></div>
        </>
      )}

      {/* Filter Toolbar */}
      <div className="px-6 py-4 border-b border-gray-100 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs font-semibold text-gray-500 flex items-center gap-2">
            <i className="fas fa-filter text-emerald-600"></i>
            <span>{t('filter_list', 'Bộ lọc danh sách')}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowCreateEmployer(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-700"
            >
              <i className="fas fa-user-plus" />
              Tạo nhà tuyển dụng
            </button>
            {/* Role Filter */}
            <select 
              className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-medium text-gray-700 outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all cursor-pointer"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="">{t('all_roles', 'Tất cả vai trò')}</option>
              <option value="CANDIDATE">{t('candidate', 'Ứng viên')}</option>
              <option value="EMPLOYER">{t('employer', 'Nhà tuyển dụng')}</option>
              <option value="ADMIN">{t('admin', 'Quản trị viên')}</option>
            </select>
            
            {/* Status Filter */}
            <select 
              className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-medium text-gray-700 outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all cursor-pointer"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">{t('all_statuses', 'Tất cả trạng thái')}</option>
              <option value="ACTIVE">{t('active', 'Hoạt động')}</option>
              <option value="BANNED">{t('banned', 'Đã khóa')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table Content */}
      <div className="block w-full overflow-x-auto">
        <table className="items-center w-full bg-transparent border-collapse">
          <thead>
            <tr className="bg-gray-50/80 border-b border-gray-100 text-gray-500 uppercase text-[11px] font-bold tracking-wider text-left">
              <th className="px-6 py-3.5">
                {t('email_label', 'Địa chỉ Email')}
              </th>
              <th className="px-6 py-3.5">
                {t('account_type', 'Loại tài khoản')}
              </th>
              <th className="px-6 py-3.5">
                {t('role', 'Vai trò')}
              </th>
              <th className="px-6 py-3.5">
                {t('profile_status', 'Trạng thái')}
              </th>
              <th className="px-6 py-3.5 text-right">
                {t('action_header', 'Hành động')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan="5" className="text-center py-12 text-gray-400">
                  <i className="fas fa-circle-notch fa-spin text-2xl text-emerald-600 mb-2"></i>
                  <p className="text-xs">{t('loading', 'Đang tải...')}</p>
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center py-12 text-gray-400">
                  <i className="fas fa-user-slash text-2xl text-gray-300 mb-2"></i>
                  <p className="text-xs">{t('no_users_found', 'Không tìm thấy người dùng nào')}</p>
                </td>
              </tr>
            ) : (
              users.map((user) => {
                const isAdmin = user.role === "SUPER_ADMIN" || user.role === "SYSTEM_ADMIN" || user.role === "ADMIN";
                const initial = (user.email || "U").charAt(0).toUpperCase();

                return (
                  <tr key={user.id} className="hover:bg-gray-50/60 transition-colors">
                    {/* Email with avatar */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gray-100 text-gray-700 font-bold text-xs flex items-center justify-center flex-shrink-0">
                          {initial}
                        </div>
                        <span className="font-bold text-xs text-gray-900">{user.email}</span>
                      </div>
                    </td>

                    {/* Account Type */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {user.accountType === "GOOGLE" ? (
                        <span className="bg-red-50 text-red-600 border border-red-200/80 px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1.5">
                          <i className="fab fa-google text-[10px]"></i> Google
                        </span>
                      ) : (
                        <span className="bg-gray-100 text-gray-700 border border-gray-200 px-2.5 py-1 rounded-lg text-[11px] font-medium">
                          {t('default_account', 'Mặc định')}
                        </span>
                      )}
                    </td>

                    {/* Role */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getRoleBadge(user.role)}
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(user.status)}
                    </td>

                    {/* Action Button */}
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => handleViewDetail(user)}
                          title="Xem chi tiết người dùng"
                          className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700 inline-flex items-center justify-center transition-all cursor-pointer shadow-xs"
                        >
                          <i className="fas fa-eye text-xs"></i>
                        </button>

                        {!isAdmin ? (
                          <button
                            onClick={() => handleRequestToggle(user)}
                            className={`${
                              user.status === "ACTIVE" 
                                ? "bg-red-50 text-red-700 hover:bg-red-600 hover:text-white border border-red-200 hover:border-transparent" 
                                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white border border-emerald-200 hover:border-transparent"
                            } text-xs font-bold px-3.5 py-1.5 rounded-xl transition-all inline-flex items-center gap-1.5 cursor-pointer`}
                          >
                            <i className={`fas ${user.status === "ACTIVE" ? "fa-lock" : "fa-unlock"} text-[10px]`}></i>
                            <span>{user.status === "ACTIVE" ? t('lock', 'Khóa') : t('unlock', 'Mở khóa')}</span>
                          </button>
                        ) : (
                          <span className="text-gray-400 font-semibold text-xs inline-flex items-center gap-1.5 px-2">
                            <i className="fas fa-user-shield text-gray-400"></i>
                            <span>{t('super_admin', 'Super Admin')}</span>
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
      
      {/* Modern Pagination Toolbar */}
      <div className="py-3.5 px-6 flex justify-between items-center border-t border-gray-100 bg-gray-50/40">
        <div className="text-xs text-gray-500 font-medium">
          {t('showing_users_count', { count: users.length, defaultValue: `Hiển thị ${users.length} người dùng` })}
        </div>

        <div className="flex items-center gap-2">
          <button 
            disabled={pagination.page === 0}
            onClick={() => fetchUsers(pagination.page - 1)}
            className="bg-white border border-gray-200 text-gray-700 px-3 py-1.5 rounded-xl text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 transition-all cursor-pointer flex items-center gap-1"
          >
            <i className="fas fa-chevron-left text-[10px]"></i>
            <span>{t('prev', 'Trước')}</span>
          </button>
          
          <span className="text-xs font-bold text-gray-700 px-2.5 py-1 bg-white border border-gray-200 rounded-lg">
            {t('page_info', { page: pagination.page + 1, total: pagination.totalPages || 1, defaultValue: `Trang ${pagination.page + 1} / ${pagination.totalPages || 1}` })}
          </span>

          <button 
            disabled={pagination.page >= (pagination.totalPages || 1) - 1}
            onClick={() => fetchUsers(pagination.page + 1)}
            className="bg-white border border-gray-200 text-gray-700 px-3 py-1.5 rounded-xl text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 transition-all cursor-pointer flex items-center gap-1"
          >
            <span>{t('next', 'Sau')}</span>
            <i className="fas fa-chevron-right text-[10px]"></i>
          </button>
        </div>
      </div>

    </div>
  );
}
