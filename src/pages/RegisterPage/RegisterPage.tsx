import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { ROUTES } from '../../router/routes';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { Mail, Lock, User, Briefcase, FileText, Globe, MapPin, Building, Users, ArrowLeft } from 'lucide-react';
import styles from './RegisterPage.module.css';

export const RegisterPage: React.FC = () => {
  const { register, loading, error: authError, resetError } = useAuth();
  const [role, setRole] = useState<'CANDIDATE' | 'HR'>('CANDIDATE');
  const [step, setStep] = useState(1); // HR multi-stage control

  // Personal account details
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');

  // Company details (HR only)
  const [companyName, setCompanyName] = useState('');
  const [taxCode, setTaxCode] = useState('');
  const [website, setWebsite] = useState('');
  const [address, setAddress] = useState('');
  const [industry, setIndustry] = useState('');
  const [companySize, setCompanySize] = useState('50-200 employees');
  const [description, setDescription] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);

  const handleRoleToggle = (selectedRole: 'CANDIDATE' | 'HR') => {
    setRole(selectedRole);
    setStep(1);
    setErrors({});
    resetError();
  };

  const validateStep1 = () => {
    const errs: Record<string, string> = {};
    if (!fullName) errs.fullName = 'Họ và tên không được để trống';
    if (!email) errs.email = 'Email không được để trống';
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = 'Email không hợp lệ';
    
    if (!password) {
      errs.password = 'Mật khẩu không được để trống';
    } else if (password.length < 8) {
      errs.password = 'Mật khẩu phải chứa ít nhất 8 ký tự';
    }
    
    if (!confirmPassword) {
      errs.confirmPassword = 'Xác nhận mật khẩu không được để trống';
    } else if (password !== confirmPassword) {
      errs.confirmPassword = 'Xác nhận mật khẩu không trùng khớp';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep2 = () => {
    const errs: Record<string, string> = {};
    if (!companyName) errs.companyName = 'Tên công ty không được để trống';
    if (!taxCode) errs.taxCode = 'Mã số thuế không được để trống';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateStep1()) {
      setStep(2);
      resetError();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (role === 'CANDIDATE') {
      if (!validateStep1()) return;
      try {
        await register({ email, password, fullName, role: 'CANDIDATE' });
        localStorage.setItem('temp_fullName', fullName);
        setSuccess(true);
      } catch {
        // Redux store logs error
      }
    } else {
      if (!validateStep2()) return;
      try {
        await register({ email, password, fullName, role: 'HR' });
        localStorage.setItem('temp_fullName', fullName);
        // Cache HR company details to localStorage
        const companyInfo = {
          name: companyName,
          taxCode,
          website,
          address,
          industry,
          companySize,
          description,
        };
        localStorage.setItem('hr_pending_company', JSON.stringify(companyInfo));
        setSuccess(true);
      } catch {
        // Redux store logs error
      }
    }
  };

  if (success) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.successIcon}>✉️</div>
          <h2 className={styles.successTitle}>Xác thực Email của bạn</h2>
          <p className={styles.successDesc}>
            Chúng tôi đã gửi một liên kết xác thực đến địa chỉ email <strong>{email}</strong>. 
            Vui lòng kiểm tra hộp thư đến (và thư rác) để hoàn tất đăng ký tài khoản {role === 'HR' ? 'Nhà tuyển dụng' : 'Ứng viên'}.
          </p>
          {role === 'HR' && (
            <div className={styles.hrSuccessNotice}>
              <strong>Lưu ý:</strong> Sau khi xác thực email, bạn sẽ đăng nhập để tiến hành gửi thông tin doanh nghiệp ({companyName}) lên Ban quản trị xét duyệt.
            </div>
          )}
          <Link to={ROUTES.LOGIN} className={styles.backToLogin}>
            Đăng nhập ngay
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.backHome}>
          <Link to={ROUTES.HOME} className={styles.backHomeLink}>
            <ArrowLeft size={16} /> Quay lại Trang chủ
          </Link>
        </div>
        
        <div className={styles.logo}>PTIT JobPortal</div>
        
        {/* Role Selector Header */}
        <div className={styles.roleToggle}>
          <button
            type="button"
            className={`${styles.roleTab} ${role === 'CANDIDATE' ? styles.activeTab : ''}`}
            onClick={() => handleRoleToggle('CANDIDATE')}
          >
            Ứng viên
          </button>
          <button
            type="button"
            className={`${styles.roleTab} ${role === 'HR' ? styles.activeTab : ''}`}
            onClick={() => handleRoleToggle('HR')}
          >
            Nhà tuyển dụng
          </button>
        </div>

        <div className={styles.cardHeader}>
          <h2>Đăng ký tài khoản</h2>
          <p>
            {role === 'CANDIDATE'
              ? 'Tạo hồ sơ ứng tuyển và kết nối với các doanh nghiệp lớn'
              : `Đăng ký tuyển dụng doanh nghiệp (Bước ${step}/2)`}
          </p>
        </div>

        {authError && (
          <div className={styles.authError}>
            {authError}
          </div>
        )}

        {/* Candidate / HR Step 1 Forms */}
        {role === 'CANDIDATE' || step === 1 ? (
          <form onSubmit={role === 'CANDIDATE' ? handleSubmit : handleNextStep} className={styles.form}>
            <Input
              label="Họ và tên"
              type="text"
              placeholder="Nguyễn Văn A"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              error={errors.fullName}
              icon={<User size={18} />}
              required
            />
            <Input
              label="Địa chỉ Email"
              type="email"
              placeholder="email@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              icon={<Mail size={18} />}
              required
            />
            <Input
              label="Mật khẩu"
              type="password"
              placeholder="Tối thiểu 8 ký tự"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              icon={<Lock size={18} />}
              required
            />
            <Input
              label="Xác nhận mật khẩu"
              type="password"
              placeholder="Nhập lại mật khẩu"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={errors.confirmPassword}
              icon={<Lock size={18} />}
              required
            />
            
            {role === 'CANDIDATE' ? (
              <Button type="submit" isLoading={loading} fullWidth>
                Đăng ký ứng tuyển
              </Button>
            ) : (
              <Button type="submit" fullWidth>
                Tiếp tục (Thông tin công ty)
              </Button>
            )}
          </form>
        ) : (
          /* HR Step 2: Company Details Form */
          <form onSubmit={handleSubmit} className={styles.form}>
            <Input
              label="Tên doanh nghiệp / Công ty"
              type="text"
              placeholder="Công ty Cổ phần Công nghệ PTIT"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              error={errors.companyName}
              icon={<Building size={18} />}
              required
            />
            <Input
              label="Mã số thuế"
              type="text"
              placeholder="0101234567"
              value={taxCode}
              onChange={(e) => setTaxCode(e.target.value)}
              error={errors.taxCode}
              icon={<FileText size={18} />}
              required
            />
            <div className={styles.row}>
              <Input
                label="Lĩnh vực hoạt động"
                type="text"
                placeholder="Ví dụ: Công nghệ thông tin"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                icon={<Briefcase size={16} />}
              />
              <div className={styles.selectWrapper}>
                <label className={styles.selectLabel}>Quy mô công ty</label>
                <div className={styles.selectContainer}>
                  <Users className={styles.selectIcon} size={16} />
                  <select
                    className={styles.selectInput}
                    value={companySize}
                    onChange={(e) => setCompanySize(e.target.value)}
                  >
                    <option value="1-10 employees">1 - 10 nhân sự</option>
                    <option value="10-50 employees">10 - 50 nhân sự</option>
                    <option value="50-200 employees">50 - 200 nhân sự</option>
                    <option value="200-500 employees">200 - 500 nhân sự</option>
                    <option value="500+ employees">Trên 500 nhân sự</option>
                  </select>
                </div>
              </div>
            </div>
            <Input
              label="Địa chỉ văn phòng"
              type="text"
              placeholder="Km10 Nguyễn Trãi, Hà Đông, Hà Nội"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              icon={<MapPin size={18} />}
            />
            <Input
              label="Trang web doanh nghiệp"
              type="url"
              placeholder="https://company.com"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              icon={<Globe size={18} />}
            />
            
            <div className={styles.textareaWrapper}>
              <label className={styles.textareaLabel}>Mô tả / Giới thiệu công ty</label>
              <textarea
                className={styles.textarea}
                placeholder="Giới thiệu đôi nét về doanh nghiệp..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>

            <div className={styles.actionButtons}>
              <button
                type="button"
                className={styles.backBtn}
                onClick={() => setStep(1)}
                disabled={loading}
              >
                Quay lại
              </button>
              <Button type="submit" isLoading={loading} className={styles.submitBtn}>
                Đăng ký tuyển dụng
              </Button>
            </div>
          </form>
        )}

        <div className={styles.toggleText}>
          Đã có tài khoản?{' '}
          <Link to={ROUTES.LOGIN} className={styles.toggleLink}>
            Đăng nhập
          </Link>
        </div>
      </div>
    </div>
  );
};
export default RegisterPage;
