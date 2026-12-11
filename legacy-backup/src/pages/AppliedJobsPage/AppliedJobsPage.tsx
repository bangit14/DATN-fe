import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './AppliedJobsPage.module.css';

interface JobItem {
  id: string;
  title: string;
  company: string;
  salary: string;
  location: string;
  logoText: string;
  logoBg: string;
  logoColor: string;
  appliedDate: string;
  appliedStatus: 'SUBMITTED' | 'REVIEWING' | 'INTERVIEW' | 'ACCEPTED' | 'REJECTED';
}

export const AppliedJobsPage: React.FC = () => {
  const navigate = useNavigate();

  const [appliedJobs] = useState<JobItem[]>(() => {
    const cached = localStorage.getItem('user_applied_jobs');
    if (cached) return JSON.parse(cached);
    
    // Default mock applications
    return [
      {
        id: 'job-2',
        title: 'Leader Thương Mại Điện Tử (Ecommerce Manager)',
        company: 'CÔNG TY CỔ PHẦN QUỐC TẾ LV GLOBAL',
        salary: '15 - 20 triệu',
        location: 'hn',
        logoText: 'LV',
        logoBg: '#dcfce7',
        logoColor: '#16a34a',
        appliedDate: '15/07/2026',
        appliedStatus: 'INTERVIEW',
      },
      {
        id: 'job-7',
        title: 'Thực tập sinh Lập trình ReactJS / Frontend Developer',
        company: 'CÔNG TY PHẦN MỀM PTIT TECH',
        salary: 'Thực tập',
        location: 'hn',
        logoText: 'PT',
        logoBg: '#e0f2fe',
        logoColor: '#0369a1',
        appliedDate: '17/07/2026',
        appliedStatus: 'SUBMITTED',
      }
    ];
  });

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'SUBMITTED': return { text: 'Đã nộp hồ sơ', style: styles.statusSubmit };
      case 'REVIEWING': return { text: 'Đang xem xét', style: styles.statusReview };
      case 'INTERVIEW': return { text: 'Hẹn phỏng vấn', style: styles.statusInterview };
      case 'ACCEPTED': return { text: 'Được nhận', style: styles.statusAccept };
      case 'REJECTED': return { text: 'Từ chối', style: styles.statusReject };
      default: return { text: 'Đã nộp', style: styles.statusSubmit };
    }
  };

  const getLocationLabel = (loc: string) => {
    if (loc === 'hn') return 'Hà Nội';
    if (loc === 'hcm') return 'TP. Hồ Chí Minh';
    if (loc === 'dn') return 'Đà Nẵng';
    return loc;
  };

  return (
    <div className={styles.container}>
      <div className={styles.headerSection}>
        <h1 className={styles.title}>Việc làm đã ứng tuyển</h1>
        <p className={styles.subtitle}>Xem lại tiến trình hồ sơ của các công việc bạn đã ứng ứng tuyển thành công.</p>
      </div>

      {appliedJobs.length > 0 ? (
        <div className={styles.jobsGrid}>
          {appliedJobs.map((job) => {
            const status = getStatusLabel(job.appliedStatus);
            return (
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
                    <span className={styles.appliedDate}>
                      Ngày nộp: {job.appliedDate}
                    </span>
                  </div>
                </div>
                <div className={styles.jobCardBottom}>
                  <div className={styles.jobBadges}>
                    <span className={styles.jobBadge}>{job.salary}</span>
                    <span className={styles.jobBadge}>{getLocationLabel(job.location)}</span>
                  </div>
                  <span className={`${styles.appliedStatusBadge} ${status.style}`}>
                    {status.text}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className={styles.emptyState}>
          <h3>Chưa ứng tuyển công việc nào</h3>
          <p>Nộp hồ sơ trực tuyến ngay để bắt đầu chặng đường sự nghiệp mới của bạn!</p>
          <button className={styles.browseBtn} onClick={() => navigate('/jobs')}>
            Tìm kiếm cơ hội ngay
          </button>
        </div>
      )}
    </div>
  );
};
export default AppliedJobsPage;
