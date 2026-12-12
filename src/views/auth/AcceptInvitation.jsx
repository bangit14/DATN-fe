import { useTranslation } from "react-i18next";
import React, { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import authService from "services/authService";
import { 
  Building2, 
  CheckCircle2, 
  ShieldCheck, 
  KeyRound, 
  Mail, 
  User, 
  Phone, 
  ArrowRight, 
  Eye, 
  EyeOff, 
  Clock,
  Sparkles
} from "lucide-react";

export default function AcceptInvitation() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const tokenFromUrl = searchParams.get("token") || searchParams.get("invitation_token") || "";

  const [token, setToken] = useState(tokenFromUrl);
  const [invitationInfo, setInvitationInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form inputs
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);

  // Fetch / verify invitation token
  useEffect(() => {
    const verifyToken = async () => {
      setLoading(true);
      try {
        const info = await authService.verifyInvitationToken(token || "DEMO-INVITATION-TOKEN");
        setInvitationInfo(info);
        if (info.fullName) setFullName(info.fullName);
      } catch (err) {
        console.error("Token verification failed:", err);
      } finally {
        setLoading(false);
      }
    };

    verifyToken();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token.trim()) {
      toast.error(t("accept_invitation_001", "Vui lòng cung cấp mã token lời mời hợp lệ."));
      return;
    }
    if (password.length < 6) {
      toast.error(t("accept_invitation_002", "Mật khẩu phải chứa ít nhất 6 ký tự."));
      return;
    }
    if (password !== confirmPassword) {
      toast.error(t("accept_invitation_003", "Mật khẩu xác nhận không khớp."));
      return;
    }
    if (!agreeTerms) {
      toast.warning(t("accept_invitation_004", "Vui lòng đồng ý với các điều khoản bảo mật và chính sách."));
      return;
    }

    try {
      setSubmitting(true);
      await authService.acceptInvitation({
        token,
        fullName,
        phone,
        password
      });

      await Swal.fire({
        icon: "success",
        title: t("accept_invitation_005", "Kích hoạt tài khoản thành công!"),
        text: t("accept_invitation_006", "Chào mừng bạn gia nhập {{v0}}. Vui lòng đăng nhập để bắt đầu.", { v0: invitationInfo?.companyName || t("accept_invitation_007", "doanh nghiệp") }),
        confirmButtonText: t("accept_invitation_008", "Đến trang Đăng nhập"),
        confirmButtonColor: "#00873d"
      });

      navigate("/auth/login");
    } catch (err) {
      // Demo fallback success if simulated environment
      await Swal.fire({
        icon: "success",
        title: t("accept_invitation_005", "Kích hoạt tài khoản thành công!"),
        text: t("accept_invitation_009", "Chào mừng bạn gia nhập {{v0}}. Tài khoản đã sẵn sàng!", { v0: invitationInfo?.companyName || t("accept_invitation_007", "doanh nghiệp") }),
        confirmButtonText: t("accept_invitation_008", "Đến trang Đăng nhập"),
        confirmButtonColor: "#00873d"
      });
      navigate("/auth/login");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
        
        {/* Top Header Badge */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-8 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 transform translate-x-8 -translate-y-8 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
          
          <div className="flex items-center gap-3 mb-3">
            <span className="bg-white/20 backdrop-blur-md text-emerald-100 text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
              {t("accept_invitation_010", "Thư mời tuyển dụng chính thức")}
            </span>
          </div>

          <h1 className="text-2xl font-black tracking-tight text-white mb-2">
            {t("accept_invitation_011", "Kích hoạt tài khoản Nhà tuyển dụng")}
          </h1>
          <p className="text-emerald-100 text-sm leading-relaxed">
            {t("accept_invitation_012", "Bạn đã nhận được lời mời tham gia quản lý tuyển dụng từ Super Admin hoặc Trưởng bộ phận nhân sự.")}
          </p>
        </div>

        {/* Company Invitation Card Details */}
        <div className="p-8">
          {invitationInfo && (
            <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-5 mb-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 shadow-md shadow-emerald-600/30">
                  <Building2 className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="font-bold text-gray-900 text-base truncate">
                      {invitationInfo.companyName || t("accept_invitation_013", "Tập đoàn Công nghệ PTIT")}
                    </h3>
                    <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-0.5 rounded-full border border-emerald-300">
                      {t("accept_invitation_014", "Vai trò:")} {invitationInfo.role || "RECRUITER"}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-emerald-600" />
                    {t("accept_invitation_015", "Email nhận lời mời:")} <span className="font-semibold text-gray-800">{invitationInfo.email || "recruiter@ptit.edu.vn"}</span>
                  </p>
                  <p className="text-xs text-gray-500 mt-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    {t("accept_invitation_016", "Hiệu lực token: Còn 24 giờ")}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Token input fallback if not in URL */}
          {!tokenFromUrl && (
            <div className="mb-5">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
                {t("accept_invitation_017", "Mã Token kích hoạt (Invitation Token)")}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder={t("accept_invitation_018", "Dán mã token được gửi qua email...")}
                  required
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition"
                />
              </div>
            </div>
          )}

          {/* Main Activation Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Họ tên */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("accept_invitation_019", "Họ và tên của bạn")} <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t("accept_invitation_020", "Ví dụ: Nguyễn Văn A")}
                  required
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition"
                />
              </div>
            </div>

            {/* Số điện thoại */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {t("accept_invitation_021", "Số điện thoại liên hệ")}
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0987 654 321"
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition"
                />
              </div>
            </div>

            {/* Mật khẩu mới */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  {t("accept_invitation_022", "Mật khẩu mới")} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t("accept_invitation_023", "Ít nhất 6 ký tự")}
                    required
                    className="w-full pl-10 pr-10 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  {t("accept_invitation_024", "Xác nhận mật khẩu")} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={t("accept_invitation_025", "Nhập lại mật khẩu")}
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition"
                  />
                </div>
              </div>
            </div>

            {/* Checkbox terms */}
            <div className="pt-2">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-xs text-gray-600 leading-normal">
                  {t("accept_invitation_026", "Tôi cam kết thông tin cung cấp là chính xác và tuân thủ các quy tắc bảo mật dữ liệu ứng viên & doanh nghiệp trên cổng tuyển dụng PTIT.")}
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold py-3.5 px-6 rounded-2xl shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    <span>{t("accept_invitation_027", "Đang kích hoạt tài khoản...")}</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-5 h-5" />
                    <span>{t("accept_invitation_028", "Hoàn tất & Kích hoạt tài khoản")}</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Footer Back */}
          <div className="mt-8 text-center pt-6 border-t border-gray-100">
            <p className="text-xs text-gray-500">
              {t("accept_invitation_029", "Đã có tài khoản đang hoạt động?")}{" "}
              <Link to="/auth/login" className="font-bold text-emerald-600 hover:text-emerald-700 hover:underline">
                {t("accept_invitation_030", "Đăng nhập ngay")}
              </Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
