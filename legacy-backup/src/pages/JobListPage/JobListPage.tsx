import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, SlidersHorizontal, ChevronDown, ChevronUp, Heart } from 'lucide-react';
import styles from './JobListPage.module.css';

interface JobItem {
  id: string;
  title: string;
  company: string;
  salary: string;
  location: string;
  jobType: string;
  experience: string;
  level: string;
  logoText: string;
  logoBg: string;
  logoColor: string;
}

export const JobListPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchKeyword, setSearchKeyword] = useState('');
  const [location, setLocation] = useState('all');
  const [jobType, setJobType] = useState('all');
  const [experience, setExperience] = useState('all');
  const [level, setLevel] = useState('all');
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Pre-configured mock database of jobs
  const initialJobs: JobItem[] = [
    {
      id: 'job-1',
      title: 'Nhân Viên Kinh Doanh - Không Yêu Cầu Kinh Nghiệm - Được Đào Tạo',
      company: 'CÔNG TY CỔ PHẦN PHÁT TRIỂN ĐẦU TƯ SC GROUP',
      salary: 'Thoả thuận',
      location: 'hcm',
      jobType: 'fulltime',
      experience: 'none',
      level: 'staff',
      logoText: 'SG',
      logoBg: '#fef3c7',
      logoColor: '#d97706',
    },
    {
      id: 'job-2',
      title: 'Leader Thương Mại Điện Tử (Ecommerce Manager)',
      company: 'CÔNG TY CỔ PHẦN QUỐC TẾ LV GLOBAL',
      salary: '15 - 20 triệu',
      location: 'hn',
      jobType: 'fulltime',
      experience: '1-3',
      level: 'lead',
      logoText: 'LV',
      logoBg: '#dcfce7',
      logoColor: '#16a34a',
    },
    {
      id: 'job-3',
      title: 'Kế Toán Dịch Vụ (Có Kinh Nghiệm Từ 2 Năm Trở Lên)',
      company: 'CÔNG TY TNHH GLOBAL STRATEGY & INVESTMENT',
      salary: 'Thoả thuận',
      location: 'hn',
      jobType: 'fulltime',
      experience: '1-3',
      level: 'staff',
      logoText: 'GS',
      logoBg: '#dbeafe',
      logoColor: '#2563eb',
    },
    {
      id: 'job-4',
      title: 'Kế Toán Tổng Hợp (Thu Nhập 18-22 Triệu) Tại Thanh Xuân',
      company: 'CÔNG TY CỔ PHẦN LIFETECH VIỆT NAM',
      salary: '18 - 22 triệu',
      location: 'hn',
      jobType: 'fulltime',
      experience: '1-3',
      level: 'staff',
      logoText: 'LT',
      logoBg: '#f3e8ff',
      logoColor: '#9333ea',
    },
    {
      id: 'job-5',
      title: 'Furniture Supply Chain Merchandiser / Lương Cơ Bản Cao',
      company: 'CÔNG TY TNHH CUNG ỨNG NỘI THẤT WOODLAND',
      salary: 'Upto 18 Triệu',
      location: 'hcm',
      jobType: 'fulltime',
      experience: '3-5',
      level: 'staff',
      logoText: 'WL',
      logoBg: '#ffe4e6',
      logoColor: '#e11d48',
    },
    {
      id: 'job-6',
      title: 'Nhân Viên Tư Vấn/Sales Bất Động Sản Mảng Cho Thuê Căn Hộ',
      company: 'CÔNG TY CỔ PHẦN DỊCH VỤ ĐỊA ỐC CONS LAND',
      salary: 'Thoả thuận',
      location: 'dn',
      jobType: 'fulltime',
      experience: 'none',
      level: 'staff',
      logoText: 'CL',
      logoBg: '#ede9fe',
      logoColor: '#7c3aed',
    },
    {
      id: 'job-7',
      title: 'Thực tập sinh Lập trình ReactJS / Frontend Developer',
      company: 'CÔNG TY PHẦN MỀM PTIT TECH',
      salary: 'Thực tập',
      location: 'hn',
      jobType: 'intern',
      experience: 'none',
      level: 'intern',
      logoText: 'PT',
      logoBg: '#e0f2fe',
      logoColor: '#0369a1',
    },
  ];

  // Load favorites from localStorage
  const [savedJobIds, setSavedJobIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('user_saved_jobs');
    return saved ? JSON.parse(saved) : ['job-1', 'job-4'];
  });

  useEffect(() => {
    localStorage.setItem('user_saved_jobs', JSON.stringify(savedJobIds));
  }, [savedJobIds]);

  const toggleSaveJob = (id: string) => {
    if (savedJobIds.includes(id)) {
      setSavedJobIds(savedJobIds.filter(item => item !== id));
    } else {
      setSavedJobIds([...savedJobIds, id]);
    }
  };

  const getLocationLabel = (loc: string) => {
    if (loc === 'hn') return 'Hà Nội';
    if (loc === 'hcm') return 'TP. Hồ Chí Minh';
    if (loc === 'dn') return 'Đà Nẵng';
    return loc;
  };

  // Filter jobs logic
  const filteredJobs = initialJobs.filter(job => {
    // Keyword filter
    if (searchKeyword && !job.title.toLowerCase().includes(searchKeyword.toLowerCase()) && !job.company.toLowerCase().includes(searchKeyword.toLowerCase())) {
      return false;
    }
    // Location filter
    if (location !== 'all' && job.location !== location) {
      return false;
    }
    // Job Type filter
    if (jobType !== 'all' && job.jobType !== jobType) {
      return false;
    }
    // Experience filter
    if (experience !== 'all' && job.experience !== experience) {
      return false;
    }
    // Level filter
    if (level !== 'all' && job.level !== level) {
      return false;
    }
    return true;
  });

  return (
    <div className={styles.container}>
      {/* Header section */}
      <div className={styles.headerSection}>
        <h1 className={styles.title}>Tìm kiếm cơ hội việc làm tốt nhất</h1>
        <p className={styles.subtitle}>Sử dụng các bộ lọc nâng cao bên dưới để tìm kiếm việc làm phù hợp nhất với năng lực của bạn.</p>
      </div>

      {/* Search options bar */}
      <div className={styles.searchWrapper}>
        <div className={styles.searchInputs}>
          <div className={styles.inputField}>
            <Search size={18} className={styles.searchIcon} />
            <input 
              type="text" 
              placeholder="Vị trí tuyển dụng, tên công ty, kỹ năng..." 
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
          <div className={styles.selectField}>
            <MapPin size={18} className={styles.locationIcon} />
            <select value={location} onChange={(e) => setLocation(e.target.value)}>
              <option value="all">Địa điểm (Tất cả)</option>
              <option value="hn">Hà Nội</option>
              <option value="hcm">TP. Hồ Chí Minh</option>
              <option value="dn">Đà Nẵng</option>
            </select>
          </div>
        </div>

        {/* Advanced Filters and Action Button */}
        <div className={styles.actionBtnRow}>
          <button 
            className={styles.toggleAdvBtn}
            onClick={() => setShowAdvanced(!showAdvanced)}
          >
            <SlidersHorizontal size={16} /> 
            Bộ lọc nâng cao {showAdvanced ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          <button className={styles.searchBtn}>
            Tìm kiếm cơ hội
          </button>
        </div>

        {/* Collapsible Advanced Panel */}
        {showAdvanced && (
          <div className={styles.advancedPanel}>
            <div className={styles.filterGroup}>
              <label>Loại hình làm việc</label>
              <select value={jobType} onChange={(e) => setJobType(e.target.value)}>
                <option value="all">Tất cả hình thức</option>
                <option value="fulltime">Toàn thời gian</option>
                <option value="parttime">Bán thời gian</option>
                <option value="intern">Thực tập</option>
              </select>
            </div>
            <div className={styles.filterGroup}>
              <label>Kinh nghiệm yêu cầu</label>
              <select value={experience} onChange={(e) => setExperience(e.target.value)}>
                <option value="all">Tất cả kinh nghiệm</option>
                <option value="none">Không yêu cầu kinh nghiệm</option>
                <option value="1-3">1 - 3 năm kinh nghiệm</option>
                <option value="3-5">3 - 5 năm kinh nghiệm</option>
                <option value="5+">Trên 5 năm kinh nghiệm</option>
              </select>
            </div>
            <div className={styles.filterGroup}>
              <label>Cấp bậc mong muốn</label>
              <select value={level} onChange={(e) => setLevel(e.target.value)}>
                <option value="all">Tất cả cấp bậc</option>
                <option value="intern">Thực tập sinh</option>
                <option value="staff">Nhân viên chính thức</option>
                <option value="lead">Trưởng nhóm (Lead)</option>
                <option value="manager">Quản lý (Manager)</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Search Result list */}
      {filteredJobs.length > 0 ? (
        <div className={styles.jobsGrid}>
          {filteredJobs.map((job) => (
            <div key={job.id} className={styles.jobCard}>
              <div className={styles.jobCardTop}>
                <div 
                  className={styles.jobLogoSquare}
                  style={{ backgroundColor: job.logoBg, color: job.logoColor }}
                >
                  {job.logoText}
                </div>
                <div className={styles.jobCardInfo}>
                  <h3 className={styles.jobTitleText} onClick={() => navigate(`/jobs/${job.id}`)}>{job.title}</h3>
                  <p className={styles.jobCompanyText}>{job.company}</p>
                </div>
              </div>
              <div className={styles.jobCardBottom}>
                <div className={styles.jobBadges}>
                  <span className={styles.jobBadge}>{job.salary}</span>
                  <span className={styles.jobBadge}>{getLocationLabel(job.location)}</span>
                </div>
                <button 
                  className={`${styles.favoriteBtn} ${savedJobIds.includes(job.id) ? styles.favorited : ''}`}
                  onClick={() => toggleSaveJob(job.id)}
                >
                  <Heart size={18} fill={savedJobIds.includes(job.id) ? "#ef4444" : "none"} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className={styles.emptyState}>
          <h3>Không tìm thấy việc làm</h3>
          <p>Hãy thử thay đổi từ khóa hoặc điều chỉnh các bộ lọc tìm kiếm.</p>
        </div>
      )}
    </div>
  );
};
export default JobListPage;
