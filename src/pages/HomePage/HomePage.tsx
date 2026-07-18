import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { ROUTES } from '../../router/routes';
import { Search, MapPin, ChevronRight, ChevronLeft, Heart, Play, X, Sparkles, TrendingUp } from 'lucide-react';
import styles from './HomePage.module.css';

export const HomePage: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [showAlert, setShowAlert] = useState(true);
  const [activeFilter, setActiveFilter] = useState('Ngẫu Nhiên');

  const handleDashboardRedirect = () => {
    if (user?.role === 'HR') {
      navigate(ROUTES.HR_APPROVAL);
    } else {
      navigate(ROUTES.JOBS);
    }
  };

  const categories = [
    { name: 'Kinh doanh / Bán hàng', count: '1,240 việc làm' },
    { name: 'Marketing/PR/Quảng cáo', count: '420 việc làm' },
    { name: 'Chăm sóc khách hàng', count: '310 việc làm' },
    { name: 'Nhân sự/Hành chính/Pháp chế', count: '150 việc làm' },
    { name: 'Công nghệ Thông tin', count: '580 việc làm' },
    { name: 'Lao động phổ thông', count: '290 việc làm' },
  ];

  const jobs = [
    {
      title: 'Nhân Viên Kinh Doanh - Không Yêu Cầu Kinh Nghiệm - Được Đào Tạo',
      company: 'CÔNG TY CỔ PHẦN PHÁT TRIỂN ĐẦU TƯ SC GROUP',
      salary: 'Thoả thuận',
      location: 'Hồ Chí Minh',
      logoText: 'SG',
      logoBg: '#fef3c7',
      logoColor: '#d97706',
    },
    {
      title: 'Leader Thương Mại Điện Tử (Ecommerce Manager)',
      company: 'CÔNG TY CỔ PHẦN QUỐC TẾ LV GLOBAL',
      salary: '15 - 20 triệu',
      location: 'Hà Nội',
      logoText: 'LV',
      logoBg: '#dcfce7',
      logoColor: '#16a34a',
    },
    {
      title: 'Kế Toán Dịch Vụ (Có Kinh Nghiệm Từ 2 Năm Trở Lên)',
      company: 'CÔNG TY TNHH GLOBAL STRATEGY & INVESTMENT',
      salary: 'Thoả thuận',
      location: 'Hà Nội',
      logoText: 'GS',
      logoBg: '#dbeafe',
      logoColor: '#2563eb',
    },
    {
      title: 'Kế Toán Tổng Hợp (Thu Nhập 18-22 Triệu) Tại Thanh Xuân',
      company: 'CÔNG TY CỔ PHẦN LIFETECH VIỆT NAM',
      salary: '18 - 22 triệu',
      location: 'Hà Nội',
      logoText: 'LT',
      logoBg: '#f3e8ff',
      logoColor: '#9333ea',
    },
    {
      title: 'Furniture Supply Chain Merchandiser / Lương Cơ Bản Cao',
      company: 'CÔNG TY TNHH CUNG ỨNG NỘI THẤT WOODLAND',
      salary: 'Upto 18 Triệu',
      location: 'Hồ Chí Minh',
      logoText: 'WL',
      logoBg: '#ffe4e6',
      logoColor: '#e11d48',
    },
    {
      title: 'Nhân Viên Tư Vấn/Sales Bất Động Sản Mảng Cho Thuê Căn Hộ',
      company: 'CÔNG TY CỔ PHẦN DỊCH VỤ ĐỊA ỐC CONS LAND',
      salary: 'Thoả thuận',
      location: 'Đà Nẵng',
      logoText: 'CL',
      logoBg: '#ede9fe',
      logoColor: '#7c3aed',
      highlight: true
    }
  ];

  return (
    <div className={styles.container}>
      {/* Navigation Header */}
      <header className={styles.header}>
        <div className={styles.logo}>PTIT JobPortal</div>
        <nav className={styles.nav}>
          <Link to={ROUTES.JOBS} className={styles.navLink}>Việc làm</Link>
          <a href="#about" className={styles.navLink}>Về chúng tôi</a>
          <a href="#how-it-works" className={styles.navLink}>Quy trình tuyển dụng</a>
        </nav>
        <div className={styles.headerActions}>
          {isAuthenticated ? (
            <div className={styles.userActions}>
              <span className={styles.welcomeText}>Xin chào, <strong>{user?.email}</strong></span>
              <button onClick={handleDashboardRedirect} className={styles.dashboardBtn}>
                Bảng điều khiển
              </button>
              <button onClick={logout} className={styles.logoutBtn}>
                Đăng xuất
              </button>
            </div>
          ) : (
            <>
              <Link to={ROUTES.LOGIN} className={styles.loginBtn}>Đăng nhập</Link>
              <Link to={ROUTES.REGISTER} className={styles.registerBtn}>Đăng ký ngay</Link>
            </>
          )}
        </div>
      </header>

      {/* Top Banner & Search Section */}
      <section className={styles.heroSection}>
        <div className={styles.heroWrapper}>
          <h1 className={styles.heroTitle}>
            TopCV - Tạo CV, Tìm việc làm, Tuyển dụng hiệu quả
          </h1>

          {/* Search bar */}
          <div className={styles.searchContainer}>
            <div className={styles.searchField}>
              <Search className={styles.searchIcon} size={18} />
              <input type="text" placeholder="Vị trí tuyển dụng, tên công ty, kỹ năng..." />
            </div>
            <div className={styles.verticalDivider} />
            <div className={styles.locationField}>
              <MapPin className={styles.locationIcon} size={18} />
              <select className={styles.locationSelect} defaultValue="all">
                <option value="all">Địa điểm (Tất cả)</option>
                <option value="hn">Hà Nội</option>
                <option value="hcm">TP. Hồ Chí Minh</option>
                <option value="dn">Đà Nẵng</option>
              </select>
            </div>
            <button className={styles.searchSubmitBtn} onClick={() => navigate(ROUTES.JOBS)}>
              <Search size={18} style={{ marginRight: '6px' }} /> Tìm kiếm
            </button>
          </div>

          {/* Content Row: Categories Left + Banner Right */}
          <div className={styles.heroGrid}>
            {/* Category Card */}
            <div className={styles.categoryMenuCard}>
              <ul className={styles.categoryMenuList}>
                {categories.map((cat, idx) => (
                  <li key={idx} className={styles.categoryMenuListItem} onClick={() => navigate(ROUTES.JOBS)}>
                    <span>{cat.name}</span>
                    <ChevronRight size={16} className={styles.chevronIcon} />
                  </li>
                ))}
              </ul>
              <div className={styles.categoryMenuFooter}>
                <span className={styles.paginationText}>1/5</span>
                <div className={styles.paginationArrows}>
                  <button className={styles.arrowBtn}><ChevronLeft size={16} /></button>
                  <button className={styles.arrowBtn}><ChevronRight size={16} /></button>
                </div>
              </div>
            </div>

            {/* Banner Area */}
            <div className={styles.bannerContainer}>
              {/* Media Card */}
              <div className={styles.videoBanner}>
                <div className={styles.videoOverlay} />
                <div className={styles.videoContent}>
                  <h3>Tiếp lợi thế,<br />nối thành công</h3>
                  <p>TopCV - Hệ sinh thái nhân sự tiên phong ứng dụng công nghệ tại Việt Nam</p>
                  <div className={styles.playButtonContainer}>
                    <button className={styles.playBtn}>
                      <Play size={20} fill="#ffffff" color="#ffffff" />
                    </button>
                  </div>
                </div>
                <img 
                  src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=600&auto=format&fit=crop" 
                  alt="Business Meeting" 
                  className={styles.bannerImg}
                />
              </div>

              {/* Market Statistics Bar */}
              <div className={styles.marketStatsBar}>
                <div className={styles.statsHeader}>
                  <div className={styles.marketStatusBadge}>
                    <span className={styles.greenPulse} />
                    Thị trường việc làm hôm nay: {new Date().toLocaleDateString('vi-VN')}
                  </div>
                </div>
                <div className={styles.statsBody}>
                  <div className={styles.statBox}>
                    <p className={styles.statLabel}>Việc làm đang tuyển</p>
                    <p className={styles.statNumber}>
                      50.260 <TrendingUp size={16} className={styles.statArrow} />
                    </p>
                  </div>
                  <div className={styles.statBoxDivider} />
                  <div className={styles.statBox}>
                    <p className={styles.statLabel}>Việc làm mới hôm nay</p>
                    <p className={styles.statNumber}>2.556</p>
                  </div>
                  <div className={styles.robotAvatar}>🤖</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Best Jobs ("Việc làm tốt nhất") Section */}
      <section className={styles.bestJobsSection}>
        <div className={styles.jobsSectionHeader}>
          <div className={styles.titleLeft}>
            <h2>Việc làm tốt nhất</h2>
            <div className={styles.aiBadge}>
              <Sparkles size={14} style={{ marginRight: '4px' }} /> Đề xuất bởi TOPPY AI
            </div>
          </div>
          <div className={styles.headerRightLink}>
            <Link to={ROUTES.JOBS} className={styles.viewAllLink}>Xem tất cả</Link>
            <div className={styles.sectionArrows}>
              <button className={styles.arrowSmallBtn}><ChevronLeft size={16} /></button>
              <button className={styles.arrowSmallBtn}><ChevronRight size={16} /></button>
            </div>
          </div>
        </div>

        {/* Filter row */}
        <div className={styles.filterRow}>
          <div className={styles.filterDropdownWrapper}>
            <select className={styles.filterDropdown}>
              <option>Lọc theo: Địa điểm</option>
              <option>Hà Nội</option>
              <option>TP. Hồ Chí Minh</option>
              <option>Đà Nẵng</option>
            </select>
          </div>
          <div className={styles.filterTagsList}>
            {['Ngẫu Nhiên', 'Hà Nội', 'Thành phố Hồ Chí Minh', 'Miền Bắc', 'Miền Nam'].map((tag) => (
              <button
                key={tag}
                className={`${styles.filterTag} ${activeFilter === tag ? styles.activeFilterTag : ''}`}
                onClick={() => setActiveFilter(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Suggestion alert banner */}
        {showAlert && (
          <div className={styles.suggestionAlert}>
            <div className={styles.alertContent}>
              <span className={styles.alertBulb}>💡</span>
              <p>Gợi ý: Di chuột vào tiêu đề việc làm để xem thêm thông tin chi tiết</p>
            </div>
            <button className={styles.closeAlertBtn} onClick={() => setShowAlert(false)}>
              <X size={16} />
            </button>
          </div>
        )}

        {/* Jobs Grid */}
        <div className={styles.jobsGrid}>
          {jobs.map((job, idx) => (
            <div key={idx} className={`${styles.jobCard} ${job.highlight ? styles.highlightedCard : ''}`}>
              <div className={styles.jobCardTop}>
                <div 
                  className={styles.jobLogoSquare}
                  style={{ backgroundColor: job.logoBg, color: job.logoColor }}
                >
                  {job.logoText}
                </div>
                <div className={styles.jobCardInfo}>
                  <h3 className={styles.jobTitleText} onClick={() => navigate(ROUTES.JOBS)}>
                    {job.title}
                  </h3>
                  <p className={styles.jobCompanyText}>{job.company}</p>
                </div>
              </div>
              <div className={styles.jobCardBottom}>
                <div className={styles.jobBadges}>
                  <span className={styles.jobBadge}>{job.salary}</span>
                  <span className={styles.jobBadge}>{job.location}</span>
                </div>
                <button className={styles.favoriteBtn}>
                  <Heart size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
export default HomePage;
