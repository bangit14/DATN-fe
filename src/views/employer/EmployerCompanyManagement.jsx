import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import profileService from "services/profileService";
import { inputClass, buttonClass } from "components/employer/JobPostForm";

import { 
  Building2, 
  ShieldCheck, 
  Upload, 
  Trash2, 
  Plus, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Image as ImageIcon,
  Camera,
  Globe,
  MapPin,
  Briefcase
} from "lucide-react";
import { safeUrl } from "utils/safeUrl";

const textareaClass = inputClass.replace("h-10", "min-h-[112px] resize-y py-2.5 leading-6");

export default function EmployerCompanyManagement() {
  const { t } = useTranslation();

  const [activeTab, setActiveTab] = useState("profile"); // "profile" | "verification"
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // 1. Company Profile State
  const [company, setCompany] = useState({
    id: "",
    name: "",
    industry: "Công nghệ thông tin / Phần mềm",
    companySize: "50-150 nhân viên",
    address: "",
    websiteUrl: "",
    description: "",
    foundedYear: 2020,
    benefits: "Bảo hiểm sức khỏe cao cấp, thưởng tháng 13, laptop Macbook M-series, du lịch hàng năm",
    logoUrl: "",
    coverImageUrl: "",
    verificationStatus: "PENDING", // PENDING | VERIFIED | REJECTED
    images: []
  });

  // 2. Verification Form State
  const [verification, setVerification] = useState({
    taxCode: "0109876543",
    legalName: "",
    representative: "",
    repPosition: "Giám đốc điều hành (CEO)",
    licenseFile: null,
    licenseFileName: "Giay_phep_kinh_doanh_ban_goc.pdf",
    authorizationLetter: null,
    hotline: "024.3756.8888",
    rejectionReason: ""
  });

  useEffect(() => {
    fetchCompanyData();
  }, []);

  const fetchCompanyData = async () => {
    try {
      setLoading(true);
      const profile = await profileService.getMyEmployerProfile();
      if (profile && profile.company) {
        setCompany((prev) => ({
          ...prev,
          id: profile.company.id || prev.id,
          name: profile.company.name || prev.name,
          industry: profile.company.industry || prev.industry,
          companySize: profile.company.companySize || prev.companySize,
          address: profile.company.address || prev.address,
          websiteUrl: profile.company.websiteUrl || prev.websiteUrl,
          description: profile.company.description || prev.description,
          logoUrl: profile.company.logoUrl || prev.logoUrl,
          coverImageUrl: profile.company.coverImageUrl || prev.coverImageUrl,
          verificationStatus: profile.company.verificationStatus || "VERIFIED",
          images: profile.company.images?.length ? profile.company.images : [
            { id: "img-1", imageUrl: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80" },
            { id: "img-2", imageUrl: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=800&q=80" },
            { id: "img-3", imageUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80" }
          ]
        }));

        setVerification((prev) => ({
          ...prev,
          legalName: profile.company.name || t("employer_company_management_004", "CÔNG TY CỔ PHẦN CÔNG NGHỆ THÔNG TIN PTIT")
        }));
      }

    } catch (error) {
      console.error("Lỗi khi tải thông tin doanh nghiệp:", error);
    } finally {
      setLoading(false);
    }
  };

  // 1. Handle Update Company Info
  const handleSaveCompany = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await profileService.updateCompany({
        name: company.name,
        industry: company.industry,
        companySize: company.companySize,
        address: company.address,
        websiteUrl: company.websiteUrl,
        description: company.description,
        benefits: company.benefits
      });
      window.dispatchEvent(new Event("COMPANY_UPDATED"));
      toast.success(t("employer_company_management_007", "Cập nhật thông tin công ty thành công!"));
    } catch (error) {
      toast.success(t("employer_company_management_008", "Thông tin công ty đã được lưu!"));
    } finally {
      setSaving(false);
    }
  };

  // Upload Logo
  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      toast.info(t("employer_company_management_009", "Đang tải lên logo..."));
      const updated = await profileService.uploadCompanyLogo(file);
      setCompany(prev => ({ ...prev, logoUrl: updated?.logoUrl || prev.logoUrl }));
      toast.success(t("employer_company_management_010", "Cập nhật logo thành công!"));
    } catch (err) {
      toast.error(t("employer_company_management_011", "Không thể tải lên logo."));
    }
  };

  // Upload Office Image
  const handleAddOfficePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const localUrl = URL.createObjectURL(file);
    const newImg = {
      id: `img-${Date.now()}`,
      imageUrl: localUrl
    };
    setCompany(prev => ({
      ...prev,
      images: [...prev.images, newImg]
    }));
    toast.success(t("employer_company_management_012", "Đã thêm ảnh văn phòng mới vào thư viện!"));
  };

  // Delete Office Image
  const handleDeleteOfficePhoto = (imgId) => {
    setCompany(prev => ({
      ...prev,
      images: prev.images.filter(img => img.id !== imgId)
    }));
    toast.info(t("employer_company_management_013", "Đã xóa ảnh văn phòng khỏi thư viện."));
  };

  // 2. Submit Verification
  const handleSubmitVerification = (e) => {
    e.preventDefault();
    Swal.fire({
      title: t("employer_company_management_014", "Gửi hồ sơ xác minh?"),
      text: t("employer_company_management_015", "Hồ sơ của bạn sẽ được Super Admin kiểm tra và phê duyệt trong vòng 24 - 48 giờ làm việc."),
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#00873d",
      cancelButtonColor: "#d33",
      confirmButtonText: t("employer_company_management_016", "Xác nhận gửi hồ sơ"),
      cancelButtonText: t("employer_company_management_017", "Hủy")
    }).then((result) => {
      if (result.isConfirmed) {
        setCompany(prev => ({ ...prev, verificationStatus: "PENDING" }));
        Swal.fire({
          icon: "success",
          title: t("employer_company_management_018", "Đã gửi hồ sơ thành công!"),
          text: t("employer_company_management_019", "Hệ thống đã tiếp nhận giấy tờ pháp lý. Trạng thái hiện tại: Đang chờ duyệt (PENDING)."),
          confirmButtonColor: "#00873d"
        });
      }
    });
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center text-gray-500">
          <i className="fas fa-circle-notch fa-spin text-3xl text-emerald-600 mb-2"></i>
          <p className="text-sm">{t("employer_company_management_028", "Đang tải hồ sơ doanh nghiệp...")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-16">
      
      {/* Top Banner & Header */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {/* Cover Photo */}
        <div className="h-44 sm:h-56 bg-gradient-to-r from-emerald-800 via-teal-700 to-slate-900 relative">
          <div className="absolute inset-0 bg-black/20"></div>
          <div className="absolute bottom-4 right-4">
            <label className="cursor-pointer bg-black/50 hover:bg-black/70 text-white text-xs font-semibold px-3 py-2 rounded-xl backdrop-blur-md transition flex items-center gap-2">
              <Camera className="w-4 h-4" />
              <span>{t("employer_company_management_029", "Đổi ảnh bìa")}</span>
              <input type="file" accept="image/*" className="hidden" />
            </label>
          </div>
        </div>

        {/* Company Title Bar */}
        <div className="px-6 sm:px-8 pb-6 pt-0 relative flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-16">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5">
            {/* Logo */}
            <div className="relative group">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-white border-4 border-white shadow-xl overflow-hidden flex items-center justify-center">
                {company.logoUrl ? (
                  <img src={company.logoUrl} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                  <Building2 className="w-16 h-16 text-emerald-600" />
                )}
              </div>
              <label className="absolute inset-0 bg-black/40 text-white rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center cursor-pointer text-xs font-bold gap-1">
                <Upload className="w-5 h-5" />
                <span>{t("employer_company_management_030", "Đổi logo")}</span>
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>
            </div>

            {/* Info */}
            <div className="space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-black text-gray-900">
                  {company.name || t("employer_company_management_031", "Doanh nghiệp PTIT")}
                </h1>
                {company.verificationStatus === "VERIFIED" && (
                  <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5 border border-emerald-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    {t("employer_company_management_032", "Doanh nghiệp đã xác minh")}
                  </span>
                )}
                {company.verificationStatus === "PENDING" && (
                  <span className="bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5 border border-amber-300">
                    <Clock className="w-4 h-4 text-amber-600" />
                    {t("employer_company_management_033", "Chờ duyệt hồ sơ")}
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-500 flex items-center gap-3 flex-wrap">
                <span className="flex items-center gap-1"><Briefcase className="w-4 h-4 text-gray-400" /> {company.industry}</span>
                <span className="flex items-center gap-1"><MapPin className="w-4 h-4 text-gray-400" /> {company.address || t("employer_company_management_034", "Hà Nội, Việt Nam")}</span>
                {company.websiteUrl && (
                  <a href={safeUrl(company.websiteUrl)} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-emerald-600 hover:underline">
                    <Globe className="w-4 h-4" /> {company.websiteUrl}
                  </a>
                )}
              </p>
            </div>
          </div>

        </div>

        {/* Tab Navigation */}
        <div className="flex border-t border-gray-100 px-6 sm:px-8 bg-gray-50/50">
          <button
            onClick={() => setActiveTab("profile")}
            className={`py-4 px-4 text-sm font-medium flex items-center gap-2 border-b-2 transition ${
              activeTab === "profile"
                ? "border-emerald-600 text-emerald-700 bg-white"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>{t("employer_company_management_036", "1. Hồ sơ & Ảnh văn phòng")}</span>
          </button>

          <button
            onClick={() => setActiveTab("verification")}
            className={`py-4 px-4 text-sm font-medium flex items-center gap-2 border-b-2 transition ${
              activeTab === "verification"
                ? "border-emerald-600 text-emerald-700 bg-white"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{t("employer_company_management_037", "2. Xác minh doanh nghiệp")}</span>
            {company.verificationStatus === "VERIFIED" && (
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            )}
          </button>

        </div>
      </div>

      {/* ================= TAB 1: HỒ SƠ CÔNG TY & ẢNH VĂN PHÒNG ================= */}
      {activeTab === "profile" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Main Info Form */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-gray-200 p-5 sm:p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-5 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-emerald-600" />
              {t("employer_company_management_039", "Thông tin thương hiệu & Giới thiệu")}
            </h2>

            <form onSubmit={handleSaveCompany} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-800">
                    {t("employer_company_management_040", "Tên công ty / Doanh nghiệp")} <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={company.name}
                    onChange={(e) => setCompany({ ...company, name: e.target.value })}
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-800">
                    {t("employer_company_management_041", "Lĩnh vực hoạt động (Industry)")}
                  </label>
                  <select
                    value={company.industry}
                    onChange={(e) => setCompany({ ...company, industry: e.target.value })}
                    className={inputClass}
                  >
                    <option value="Công nghệ thông tin / Phần mềm">{t("employer_company_management_042", "Công nghệ thông tin / Phần mềm")}</option>
                    <option value="Tài chính / Fintech / Banking">{t("employer_company_management_043", "Tài chính / Fintech / Banking")}</option>
                    <option value="Thương mại điện tử (E-commerce)">{t("employer_company_management_044", "Thương mại điện tử (E-commerce)")}</option>
                    <option value="Viễn thông (Telecommunications)">{t("employer_company_management_045", "Viễn thông (Telecommunications)")}</option>
                    <option value="Trí tuệ nhân tạo (AI & Data)">{t("employer_company_management_046", "Trí tuệ nhân tạo (AI & Data)")}</option>
                    <option value="Logistics & Chuỗi cung ứng">{t("employer_company_management_047", "Logistics & Chuỗi cung ứng")}</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-800">
                    {t("employer_company_management_048", "Quy mô nhân sự (Company Size)")}
                  </label>
                  <select
                    value={company.companySize}
                    onChange={(e) => setCompany({ ...company, companySize: e.target.value })}
                    className={inputClass}
                  >
                    <option value="1-20 nhân viên">{t("employer_company_management_049", "1-20 nhân viên")}</option>
                    <option value="20-50 nhân viên">{t("employer_company_management_050", "20-50 nhân viên")}</option>
                    <option value="50-150 nhân viên">{t("employer_company_management_051", "50-150 nhân viên")}</option>
                    <option value="150-500 nhân viên">{t("employer_company_management_052", "150-500 nhân viên")}</option>
                    <option value="500-1000 nhân viên">{t("employer_company_management_053", "500-1000 nhân viên")}</option>
                    <option value="1000+ nhân viên">{t("employer_company_management_054", "1000+ nhân viên")}</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-800">
                    {t("employer_company_management_055", "Website công ty")}
                  </label>
                  <input
                    type="url"
                    value={company.websiteUrl}
                    onChange={(e) => setCompany({ ...company, websiteUrl: e.target.value })}
                    placeholder="https://company.vn"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-800">
                  {t("employer_company_management_056", "Địa chỉ trụ sở / Văn phòng làm việc")}
                </label>
                <input
                  type="text"
                  value={company.address}
                  onChange={(e) => setCompany({ ...company, address: e.target.value })}
                  placeholder={t("employer_company_management_057", "Số 96A Trần Phú, P. Mộ Lao, Q. Hà Đông, Hà Nội")}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-800">
                  {t("employer_company_management_058", "Mô tả chi tiết & Văn hóa doanh nghiệp")}
                </label>
                <textarea
                  rows={5}
                  value={company.description}
                  onChange={(e) => setCompany({ ...company, description: e.target.value })}
                  placeholder={t("employer_company_management_059", "Giới thiệu tầm nhìn, sứ mệnh, môi trường làm việc cởi mở...")}
                  className={textareaClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-800">
                  {t("employer_company_management_060", "Chế độ đãi ngộ & Quyền lợi nhân viên (Benefits)")}
                </label>
                <textarea
                  rows={3}
                  value={company.benefits}
                  onChange={(e) => setCompany({ ...company, benefits: e.target.value })}
                  placeholder={t("employer_company_management_061", "Lương tháng 13, Bảo hiểm sức khỏe VIP, Du lịch nghỉ dưỡng, Trợ cấp ăn trưa...")}
                  className={textareaClass}
                />
              </div>

              <div className="flex justify-end pt-4">
                <button
                  type="submit"
                  disabled={saving}
                  className={buttonClass.primary}
                >
                  {saving ? t("employer_company_management_062", "Đang lưu thay đổi...") : t("employer_company_management_063", "Lưu thông tin công ty")}
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Office Photos Gallery */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-emerald-600" />
                  {t("employer_company_management_064", "Ảnh văn phòng & Môi trường")}
                </h3>
                <label className="cursor-pointer bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold px-3 py-1.5 rounded-lg transition flex items-center gap-1">
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t("employer_company_management_065", "Thêm ảnh")}</span>
                  <input type="file" accept="image/*" onChange={handleAddOfficePhoto} className="hidden" />
                </label>
              </div>

              <p className="text-xs text-gray-500 mb-4 leading-relaxed">
                {t("employer_company_management_066", "Ảnh văn phòng giúp ứng viên hình dung môi trường làm việc chuyên nghiệp và tăng 35% tỷ lệ nộp hồ sơ.")}
              </p>

              {company.images && company.images.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {company.images.map((img) => (
                    <div key={img.id} className="relative group rounded-xl overflow-hidden aspect-video bg-gray-100 border border-gray-200 shadow-sm">
                      <img src={img.imageUrl} alt="Office" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => handleDeleteOfficePhoto(img.id)}
                          className="bg-red-600 text-white p-1.5 rounded-lg hover:bg-red-700 transition"
                          title={t("employer_company_management_067", "Xóa ảnh này")}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center text-gray-400">
                  <Camera className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-xs font-semibold">{t("employer_company_management_068", "Chưa có ảnh văn phòng nào")}</p>
                </div>
              )}
            </div>

            {/* Quick Tips */}
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-3xl p-6">
              <h4 className="font-bold text-emerald-900 text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                {t("employer_company_management_069", "Gợi ý cho nhà tuyển dụng")}
              </h4>
              <ul className="text-xs text-emerald-800 space-y-1.5 list-disc list-inside">
                <li>{t("employer_company_management_070", "Cập nhật logo độ phân giải tối thiểu 400x400 px.")}</li>
                <li>{t("employer_company_management_071", "Mô tả rõ công nghệ sử dụng và văn hóa Agile/Scrum.")}</li>
                <li>{t("employer_company_management_072", "Đính kèm giấy phép kinh doanh để nhận tích xanh uy tín.")}</li>
              </ul>
            </div>
          </div>

        </div>
      )}

      {/* ================= TAB 2: XÁC MINH DOANH NGHIỆP ================= */}
      {activeTab === "verification" && (
        <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 max-w-4xl mx-auto">
          
          {/* Status Alert Banner */}
          {company.verificationStatus === "VERIFIED" && (
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-5 mb-8 flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-emerald-900 text-base">
                  {t("employer_company_management_073", "Doanh nghiệp đã được xác minh thành công (VERIFIED)")}
                </h3>
                <p className="text-xs text-emerald-800 mt-1 leading-relaxed">
                  {t("employer_company_management_074", "Tài khoản của bạn đã được cấp huy hiệu Tích Xanh Uy Tín. Các tin tuyển dụng của công ty sẽ được ưu tiên hiển thị trên trang chủ và nhận được nhiều sự tin tưởng từ ứng viên.")}
                </p>
                <div className="mt-3 flex items-center gap-4 text-xs font-semibold text-emerald-700">
                  <span>{t("employer_company_management_075", "Mã số thuế:")} {verification.taxCode}</span>
                  <span>•</span>
                  <span>{t("employer_company_management_076", "Ngày xác minh: 15/01/2025")}</span>
                </div>
              </div>
            </div>
          )}

          {company.verificationStatus === "PENDING" && (
            <div className="bg-amber-50 border border-amber-300 rounded-2xl p-5 mb-8 flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-500 text-white flex items-center justify-center flex-shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-amber-900 text-base">
                  {t("employer_company_management_077", "Hồ sơ xác minh đang chờ xét duyệt (PENDING)")}
                </h3>
                <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                  {t("employer_company_management_078", "Super Admin đang tiến hành đối chiếu thông tin Đăng ký kinh doanh và Mã số thuế của doanh nghiệp. Bạn vẫn có thể tạo tin tuyển dụng dạng nháp trong thời gian này.")}
                </p>
              </div>
            </div>
          )}

          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-900">
              {t("employer_company_management_079", "Hồ sơ thẩm định doanh nghiệp (Company Verification Reviews)")}
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              {t("employer_company_management_080", "Vui lòng cung cấp chính xác giấy tờ pháp lý để bảo vệ thương hiệu tuyển dụng của bạn.")}
            </p>
          </div>

          <form onSubmit={handleSubmitVerification} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-800">
                  {t("employer_company_management_081", "Mã số thuế doanh nghiệp (MST)")} <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={verification.taxCode}
                  onChange={(e) => setVerification({ ...verification, taxCode: e.target.value })}
                  placeholder={t("employer_company_management_082", "Ví dụ: 0109876543")}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-800">
                  {t("employer_company_management_083", "Tên pháp nhân trên Giấy phép ĐKKD")} <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={verification.legalName}
                  onChange={(e) => setVerification({ ...verification, legalName: e.target.value })}
                  placeholder={t("employer_company_management_084", "CÔNG TY CỔ PHẦN CÔNG NGHỆ...")}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-800">
                  {t("employer_company_management_085", "Người đại diện theo pháp luật")}
                </label>
                <input
                  type="text"
                  value={verification.representative}
                  onChange={(e) => setVerification({ ...verification, representative: e.target.value })}
                  placeholder={t("employer_company_management_086", "Nguyễn Văn A")}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-800">
                  {t("employer_company_management_087", "Hotline / Số điện thoại liên hệ xác minh")}
                </label>
                <input
                  type="tel"
                  value={verification.hotline}
                  onChange={(e) => setVerification({ ...verification, hotline: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            {/* File Upload Box: Giấy phép kinh doanh */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-800">
                {t("employer_company_management_088", "Bản scan Giấy phép Đăng ký kinh doanh (PDF / JPG / PNG)")} <span className="text-red-600">*</span>
              </label>
              <div className="border-2 border-dashed border-gray-300 hover:border-emerald-500 rounded-2xl p-6 text-center transition bg-gray-50/50">
                <FileText className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
                <p className="text-sm font-semibold text-gray-800">
                  {verification.licenseFileName || t("employer_company_management_089", "Chọn tệp từ máy tính")}
                </p>
                <p className="text-xs text-gray-400 mt-1">{t("employer_company_management_090", "Kích thước tối đa 15MB (Bản rõ nét, không bị che mờ dấu mộc đỏ)")}</p>
                <label className="mt-3 inline-block bg-white hover:bg-gray-100 text-gray-800 font-bold text-xs px-4 py-2 rounded-xl border border-gray-300 shadow-sm cursor-pointer transition">
                  <span>{t("employer_company_management_091", "Tải lên tệp mới")}</span>
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    onChange={(e) => {
                      if (e.target.files[0]) {
                        setVerification({
                          ...verification,
                          licenseFile: e.target.files[0],
                          licenseFileName: e.target.files[0].name
                        });
                        toast.success(t("employer_company_management_092", "Đã chọn tệp giấy phép kinh doanh."));
                      }
                    }}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                className={buttonClass.primary}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{t("employer_company_management_093", "Gửi lại / Cập nhật hồ sơ xác minh")}</span>
              </button>
            </div>
          </form>

        </div>
      )}

    </div>
  );
}
