import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import styles from './SavedJobsPage.module.css';

interface JobItem {
  id: string;
  title: string;
  company: string;
  salary: string;
  location: string;
  logoText: string;
  logoBg: string;
  logoColor: string;
}

export const SavedJobsPage: React.FC = () => {
  const navigate = useNavigate();

  const initialJobs: JobItem[] = [
    {
      id: 'job-1',
      title: 'Nhân Viên Kinh Doanh - Không Yêu Cầu Kinh Nghiệm - Được Đào Tạo',
      company: 'CÔNG TY CỔ PHẦN PHÁT TRIỂN ĐẦU TƯ SC GROUP',
      salary: 'Thoả thuận',
      location: 'hcm',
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
      logoText: 'CL',
      logoBg: '#ede9fe',
      logoColor: '#7c3aed',
    },
  ];

  const [savedJobIds, setSavedJobIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('user_saved_jobs');
    return saved ? JSON.parse(saved) : ['job-1', 'job-4'];
  });

  useEffect(() => {
    localStorage.setItem('user_saved_jobs', JSON.stringify(savedJobIds));
  }, [savedJobIds]);

  const toggleSaveJob = (id: string) => {
    setSavedJobIds(savedJobIds.filter(item => item !== id));
  };

  const getLocationLabel = (loc: string) => {
    if (loc === 'hn') return 'Hà Nội';
    if (loc === 'hcm') return 'TP. Hồ Chí Minh';
    if (loc === 'dn') return 'Đà Nẵng';
    return loc;
  };

  const savedJobs = initialJobs.filter(job => savedJobIds.includes(job.id));

  return (
    <div className={styles.container}>
      <div className={styles.headerSection}>
        <h1 className={styles.title}>Việc làm đã lưu</h1>
        <p className={styles.subtitle}>Xem lại và quản lý các công việc bạn đã lưu để ứng tuyển sau.</p>
      </div>

      {savedJobs.length > 0 ? (
        <div className={styles.jobsGrid}>
          {savedJobs.map((job) => (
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
                  className={`${styles.favoriteBtn} ${styles.favorited}`}
                  onClick={() => toggleSaveJob(job.id)}
                >
                  <Heart size={18} fill="#ef4444" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className={styles.emptyState}>
          <h3>Chưa lưu việc làm nào</h3>
          <p>Nhấp vào biểu tượng trái tim ở các tin tuyển dụng trên trang Tìm kiếm để lưu lại tại đây.</p>
          <button className={styles.browseBtn} onClick={() => navigate('/jobs')}>
            Tìm kiếm việc làm ngay
          </button>
        </div>
      )}
    </div>
  );
};
export default SavedJobsPage;
