import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { ROUTES } from '../../../router/routes';
import { 
  Bell, MessageSquare, ChevronDown, ChevronUp, Briefcase, FileText, Settings, User, Award, LogOut
} from 'lucide-react';
import styles from './Header.module.css';

export const Header: React.FC = () => {
  const { isLoggedIn, user, logout } = useAuth() as any;
  const navigate = useNavigate();

  // Menu Dropdown states
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isOpenJobMgmt, setIsOpenJobMgmt] = useState(true);
  const [isOpenCvMgmt, setIsOpenCvMgmt] = useState(true);
  const [isOpenEmailSettings, setIsOpenEmailSettings] = useState(false);
  const [isOpenSecurity, setIsOpenSecurity] = useState(false);
  const [isOpenUpgrade, setIsOpenUpgrade] = useState(false);

  const displayName = localStorage.getItem('temp_fullName') || (user?.email ? user.email.split('@')[0] : 'Người dùng PTIT');
  
  const getStableId = (email: string) => {
    let hash = 0;
    for (let i = 0; i < email.length; i++) {
      hash = email.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash % 10000000);
  };
  const stableId = user?.email ? getStableId(user.email) : 7887188;

  const handleLogoutClick = async () => {
    setShowUserMenu(false);
    await logout();
    navigate(ROUTES.HOME);
  };

  return (
    <header className={styles.header}>
      <div className={styles.logo} onClick={() => navigate(ROUTES.HOME)}>IT Job</div>
      <nav className={styles.nav}>
        <Link to={ROUTES.JOBS} className={styles.navLink}>Việc làm</Link>
        <Link to={ROUTES.COMPANIES} className={styles.navLink}>Công ty IT</Link>
        <Link to={ROUTES.CV_TEMPLATES} className={styles.navLink}>Mẫu CV</Link>
        <Link to={ROUTES.INTERVIEW_PRACTICE} className={styles.navLink}>Luyện phỏng vấn</Link>
      </nav>
      <div className={styles.headerActions}>
        {isLoggedIn ? (
          <div className={styles.userActionsWrapper}>
            {/* Notification icon */}
            <div className={styles.iconButton}>
              <Bell size={20} />
              <span className={styles.badgeCount}>10</span>
            </div>

            {/* Chat icon */}
            <div className={styles.iconButton}>
              <MessageSquare size={20} />
            </div>

            {/* Avatar Dropdown toggle */}
            <div className={styles.avatarDropdownWrapper}>
              <div className={styles.avatarBtn} onClick={() => setShowUserMenu(!showUserMenu)}>
                <div className={styles.avatarCircle}>
                  {displayName[0].toUpperCase()}
                </div>
                <ChevronDown size={14} className={styles.avatarChevron} />
              </div>

              {showUserMenu && (
                <div className={styles.userDropdownCard}>
                  {/* User info Header */}
                  <div className={styles.dropdownUserHeader}>
                    <div className={styles.headerAvatarCircle}>
                      {displayName[0].toUpperCase()}
                    </div>
                    <div className={styles.headerUserInfo}>
                      <h4>{displayName}</h4>
                      <span className={styles.verifiedStatusBadge}>Tài khoản đã xác thực</span>
                      <p className={styles.userIdEmail}>
                        ID {stableId} | {user?.email}
                      </p>
                    </div>
                  </div>

                  {/* Menu items */}
                  <div className={styles.dropdownMenuList}>
                    {/* Group 1: Quản lý tìm việc */}
                    <div className={styles.menuGroup}>
                      <div className={styles.menuGroupHeader} onClick={() => setIsOpenJobMgmt(!isOpenJobMgmt)}>
                        <div className={styles.menuGroupTitle}>
                          <Briefcase size={18} className={styles.menuIcon} />
                          <span>Quản lý tìm việc</span>
                        </div>
                        {isOpenJobMgmt ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </div>
                      {isOpenJobMgmt && (
                        <div className={styles.menuGroupItems}>
                          <Link to={ROUTES.JOBS_SAVED} className={styles.menuSubItem} onClick={() => setShowUserMenu(false)}>Việc làm đã lưu</Link>
                          <Link to={ROUTES.JOBS_APPLIED} className={styles.menuSubItem} onClick={() => setShowUserMenu(false)}>Việc làm đã ứng tuyển</Link>
                          <Link to={ROUTES.JOBS} className={styles.menuSubItem} onClick={() => setShowUserMenu(false)}>Việc làm phù hợp với bạn</Link>
                          <Link to={ROUTES.JOBS} className={styles.menuSubItem} onClick={() => setShowUserMenu(false)}>Cài đặt gợi ý việc làm</Link>
                        </div>
                      )}
                    </div>

                    {/* Group 2: Quản lý CV & Cover letter */}
                    <div className={styles.menuGroup}>
                      <div className={styles.menuGroupHeader} onClick={() => setIsOpenCvMgmt(!isOpenCvMgmt)}>
                        <div className={styles.menuGroupTitle}>
                          <FileText size={18} className={styles.menuIcon} />
                          <span>Quản lý CV & Cover letter</span>
                        </div>
                        {isOpenCvMgmt ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </div>
                      {isOpenCvMgmt && (
                        <div className={styles.menuGroupItems}>
                          <Link to={`${ROUTES.PROFILE}?tab=cv`} className={styles.menuSubItem} onClick={() => setShowUserMenu(false)}>CV của tôi</Link>
                          <Link to={`${ROUTES.PROFILE}?tab=cv`} className={styles.menuSubItem} onClick={() => setShowUserMenu(false)}>Cover Letter của tôi</Link>
                          <Link to={`${ROUTES.PROFILE}?tab=personal`} className={styles.menuSubItem} onClick={() => setShowUserMenu(false)}>Nhà tuyển dụng muốn kết nối với bạn</Link>
                          <Link to={`${ROUTES.PROFILE}?tab=personal`} className={styles.menuSubItem} onClick={() => setShowUserMenu(false)}>Nhà tuyển dụng xem hồ sơ</Link>
                        </div>
                      )}
                    </div>

                    {/* Group 3: Cài đặt email & thông báo */}
                    <div className={styles.menuGroup}>
                      <div className={styles.menuGroupHeader} onClick={() => setIsOpenEmailSettings(!isOpenEmailSettings)}>
                        <div className={styles.menuGroupTitle}>
                          <Settings size={18} className={styles.menuIcon} />
                          <span>Cài đặt email & thông báo</span>
                        </div>
                        {isOpenEmailSettings ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </div>
                    </div>

                    {/* Group 4: Cá nhân & Bảo mật */}
                    <div className={styles.menuGroup}>
                      <div className={styles.menuGroupHeader} onClick={() => setIsOpenSecurity(!isOpenSecurity)}>
                        <div className={styles.menuGroupTitle}>
                          <User size={18} className={styles.menuIcon} />
                          <span>Cá nhân & Bảo mật</span>
                        </div>
                        {isOpenSecurity ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </div>
                      {isOpenSecurity && (
                        <div className={styles.menuGroupItems}>
                          <Link to={`${ROUTES.PROFILE}?tab=personal`} className={styles.menuSubItem} onClick={() => setShowUserMenu(false)}>Thông tin cá nhân</Link>
                          <Link to={`${ROUTES.PROFILE}?tab=password`} className={styles.menuSubItem} onClick={() => setShowUserMenu(false)}>Đổi mật khẩu</Link>
                        </div>
                      )}
                    </div>

                    {/* Group 5: Nâng cấp tài khoản */}
                    <div className={styles.menuGroup}>
                      <div className={styles.menuGroupHeader} onClick={() => setIsOpenUpgrade(!isOpenUpgrade)}>
                        <div className={styles.menuGroupTitle}>
                          <Award size={18} className={styles.menuIcon} />
                          <span>Nâng cấp tài khoản</span>
                        </div>
                        {isOpenUpgrade ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </div>
                    </div>
                  </div>

                  {/* Footer logout */}
                  <div className={styles.dropdownFooter}>
                    <button onClick={handleLogoutClick} className={styles.dropdownLogoutBtn}>
                      <LogOut size={16} style={{ marginRight: '8px' }} /> Đăng xuất
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            <Link to={ROUTES.LOGIN} className={styles.loginBtn}>Đăng nhập</Link>
            <Link to={ROUTES.REGISTER} className={styles.registerBtn}>Đăng ký ngay</Link>
          </>
        )}
      </div>
    </header>
  );
};
export default Header;
