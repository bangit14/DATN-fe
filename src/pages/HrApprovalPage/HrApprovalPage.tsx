import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { ROUTES } from '../../router/routes';
import { companyService } from '../../api/services/company.service';
import { authService } from '../../api/services/auth.service';
import { Button } from '../../components/common/Button';
import { Clock, ShieldAlert, Sparkles, LogOut, LayoutDashboard } from 'lucide-react';
import type { HrCompanyResponse } from '../../features/auth/types/auth.types';
import styles from './HrApprovalPage.module.css';

export const HrApprovalPage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [emailVerified, setEmailVerified] = useState(user?.emailVerified || false);
  const [company, setCompany] = useState<HrCompanyResponse | null>(null);
  const [loadingCompany, setLoadingCompany] = useState(false);
  const [resendingEmail, setResendingEmail] = useState(false);
  const [message, setMessage] = useState('');
  
  // Local bypass states for the admin approval sandbox
  const [simulatedApproved, setSimulatedApproved] = useState(
    localStorage.getItem('sandbox_company_approved') === 'true'
  );

  useEffect(() => {
    // If not HR, redirect out to candidate dashboard
    if (user && user.role !== 'HR') {
      navigate(ROUTES.JOBS);
    }
  }, [user, navigate]);

  // Check and auto-create company if cached during registration
  useEffect(() => {
    const autoCreateCompany = async () => {
      const cached = localStorage.getItem('hr_pending_company');
      if (cached) {
        setLoadingCompany(true);
        try {
          const parsed = JSON.parse(cached);
          const response = await companyService.create(parsed);
          setCompany(response);
          localStorage.removeItem('hr_pending_company');
          localStorage.setItem('hr_company_id', response.id);
        } catch (err: any) {
          console.error('Failed to auto-create company profile', err);
          // Fallback if website/details exists, try fetching lists
          try {
            const list = await companyService.getAll(0, 50);
            const found = list.content?.find((c: any) => c.name === JSON.parse(cached).name);
            if (found) {
              setCompany(found);
              localStorage.setItem('hr_company_id', found.id);
              localStorage.removeItem('hr_pending_company');
            }
          } catch (e) {
            console.error('Failed to fallback companies list', e);
          }
        } finally {
          setLoadingCompany(false);
        }
      } else {
        // Try fetching company if id is saved
        const companyId = localStorage.getItem('hr_company_id');
        if (companyId) {
          setLoadingCompany(true);
          try {
            const comp = await companyService.getById(companyId);
            setCompany(comp);
          } catch {
            localStorage.removeItem('hr_company_id');
          } finally {
            setLoadingCompany(false);
          }
        }
      }
    };

    if (user && user.role === 'HR') {
      autoCreateCompany();
    }
  }, [user]);

  const handleResendEmail = async () => {
    if (!user?.email) return;
    setResendingEmail(true);
    setMessage('');
    try {
      await authService.resendVerification(user.email);
      setMessage('Mã xác thực mới đã được gửi lại vào email của bạn!');
    } catch (err: any) {
      setMessage(err.response?.data?.message || 'Gửi lại mã xác thực thất bại.');
    } finally {
      setResendingEmail(false);
    }
  };

  const simulateEmailVerification = () => {
    setEmailVerified(true);
    // Persist in mock user details locally
    if (user) {
      const updatedUser = { ...user, emailVerified: true };
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
    setMessage('Xác thực email thành công (Mô phỏng)!');
  };

  const simulateAdminApproval = () => {
    setSimulatedApproved(true);
    localStorage.setItem('sandbox_company_approved', 'true');
    if (company) {
      setCompany({ ...company, verifiedStatus: 'VERIFIED' });
    }
    setMessage('Admin đã duyệt thông tin công ty thành công (Mô phỏng)!');
  };

  const handleResetSandbox = () => {
    setSimulatedApproved(false);
    setEmailVerified(user?.emailVerified || false);
    localStorage.removeItem('sandbox_company_approved');
    if (user) {
      const updatedUser = { ...user, emailVerified: false };
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
    setMessage('Đã đặt lại trạng thái kiểm thử ban đầu.');
  };

  const isFullyApproved = emailVerified && (company?.verifiedStatus === 'VERIFIED' || simulatedApproved);

  const handleGoToDashboard = () => {
    navigate(ROUTES.JOBS);
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.logo}>PTIT JobPortal</div>
        <div className={styles.userInfo}>
          <span>Tài khoản HR: <strong>{user?.email}</strong></span>
          <button onClick={logout} className={styles.logoutBtn}>
            <LogOut size={16} /> Đăng xuất
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className={styles.main}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <Clock className={styles.pendingIcon} size={48} />
            <h2>Trạng thái phê duyệt tài khoản</h2>
            <p>Tài khoản của bạn đang trong quy trình xác minh của Ban quản trị.</p>
          </div>

          {/* Status Steps */}
          <div className={styles.steps}>
            {/* Step 1: Account Creation */}
            <div className={styles.stepItem}>
              <div className={styles.stepIndicator + ' ' + styles.completedStep}>✓</div>
              <div className={styles.stepDetails}>
                <h3>Đăng ký tài khoản HR</h3>
                <p>Khởi tạo thông tin cá nhân thành công.</p>
              </div>
            </div>

            {/* Step 2: Email Verification */}
            <div className={styles.stepItem}>
              <div className={`${styles.stepIndicator} ${emailVerified ? styles.completedStep : styles.activeStep}`}>
                {emailVerified ? '✓' : '2'}
              </div>
              <div className={styles.stepDetails}>
                <div className={styles.stepTitleRow}>
                  <h3>Xác thực Địa chỉ Email</h3>
                  <span className={emailVerified ? styles.badgeSuccess : styles.badgeWarning}>
                    {emailVerified ? 'Đã xác thực' : 'Chưa xác thực'}
                  </span>
                </div>
                <p>Kích hoạt mã token được gửi đến hộp thư cá nhân của bạn.</p>
                {!emailVerified && (
                  <div className={styles.stepActions}>
                    <button 
                      onClick={handleResendEmail} 
                      disabled={resendingEmail} 
                      className={styles.actionBtn}
                    >
                      {resendingEmail ? 'Đang gửi...' : 'Gửi lại email xác thực'}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Step 3: Company Profile Creation */}
            <div className={styles.stepItem}>
              <div className={`${styles.stepIndicator} ${company ? styles.completedStep : styles.activeStep}`}>
                {company ? '✓' : '3'}
              </div>
              <div className={styles.stepDetails}>
                <div className={styles.stepTitleRow}>
                  <h3>Tạo hồ sơ doanh nghiệp</h3>
                  <span className={company ? styles.badgeSuccess : styles.badgeWarning}>
                    {company ? 'Đã tạo hồ sơ' : 'Đang xử lý...'}
                  </span>
                </div>
                {loadingCompany ? (
                  <p>Đang tự động khởi tạo hồ sơ doanh nghiệp...</p>
                ) : company ? (
                  <p>Hồ sơ công ty <strong>{company.name}</strong> (MST: {company.taxCode}) đã được cập nhật thành công.</p>
                ) : (
                  <p>Đang chờ đăng ký hồ sơ doanh nghiệp.</p>
                )}
              </div>
            </div>

            {/* Step 4: Admin Verification */}
            <div className={styles.stepItem}>
              <div className={`${styles.stepIndicator} ${isFullyApproved ? styles.completedStep : styles.waitingStep}`}>
                {isFullyApproved ? '✓' : '4'}
              </div>
              <div className={styles.stepDetails}>
                <div className={styles.stepTitleRow}>
                  <h3>Admin duyệt hồ sơ</h3>
                  <span className={
                    isFullyApproved 
                      ? styles.badgeSuccess 
                      : company?.verifiedStatus === 'REJECTED' 
                        ? styles.badgeDanger 
                        : styles.badgeWarning
                  }>
                    {isFullyApproved 
                      ? 'Đã phê duyệt' 
                      : company?.verifiedStatus === 'REJECTED' 
                        ? 'Bị từ chối' 
                        : 'Đang kiểm tra hồ sơ'}
                  </span>
                </div>
                {company?.verifiedStatus === 'REJECTED' ? (
                  <p className={styles.errorText}>
                    Hồ sơ doanh nghiệp của bạn bị từ chối duyệt. Vui lòng liên hệ ban quản trị để bổ sung giấy tờ kiểm định hợp lệ.
                  </p>
                ) : isFullyApproved ? (
                  <p>Hồ sơ đã được phê duyệt hợp lệ. Doanh nghiệp có thể bắt đầu đăng tuyển dụng.</p>
                ) : (
                  <p>Hồ sơ công ty đang được Ban quản trị PTIT JobPortal thẩm định (kiểm tra mã số thuế và giấy tờ doanh nghiệp).</p>
                )}
              </div>
            </div>
          </div>

          {/* Action button if fully approved */}
          {isFullyApproved ? (
            <div className={styles.dashboardRedirect}>
              <div className={styles.glowBox}>
                <Sparkles size={20} className={styles.sparkleIcon} />
                <span>Tài khoản của bạn đã chuyển sang trạng thái <strong>ACTIVE</strong>!</span>
              </div>
              <Button onClick={handleGoToDashboard} className={styles.dashboardBtn} fullWidth>
                <LayoutDashboard size={18} /> Đi tới Dashboard tuyển dụng
              </Button>
            </div>
          ) : (
            <div className={styles.waitingBanner}>
              <Clock size={16} /> Vui lòng chờ cho đến khi tài khoản được kích hoạt để sử dụng đầy đủ tính năng HR.
            </div>
          )}
        </div>

        {/* Sandbox Simulation Widget for Testing */}
        <div className={styles.sandbox}>
          <div className={styles.sandboxHeader}>
            <ShieldAlert size={18} />
            <h4>CÔNG CỤ KIỂM THỬ KHÁCH HÀNG (SANDBOX SIMULATOR)</h4>
          </div>
          <p className={styles.sandboxDesc}>
            Dùng các nút dưới đây để giả lập kết quả gửi từ hệ thống/Admin nhằm kiểm thử nhanh luồng thiết kế của bạn.
          </p>
          <div className={styles.sandboxActions}>
            <button onClick={simulateEmailVerification} disabled={emailVerified} className={styles.sandboxBtn}>
              Xác nhận Email (Giả lập)
            </button>
            <button onClick={simulateAdminApproval} disabled={isFullyApproved || !company} className={styles.sandboxBtn}>
              Duyệt hồ sơ công ty (Giả lập)
            </button>
            <button onClick={handleResetSandbox} className={styles.resetBtn}>
              Đặt lại từ đầu
            </button>
          </div>
          {message && <div className={styles.sandboxMessage}>{message}</div>}
        </div>
      </main>
    </div>
  );
};
export default HrApprovalPage;
