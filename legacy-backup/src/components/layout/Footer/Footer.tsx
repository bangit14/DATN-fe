import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../../router/routes';
import styles from './Footer.module.css';

export const Footer: React.FC = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.row}>
          <div className={styles.col}>
            <h3 className={styles.logo}>IT Job</h3>
            <p className={styles.desc}>
              Hệ sinh thái kết nối nhân sự công nghệ và hỗ trợ tìm kiếm việc làm tối ưu cho ứng viên IT hàng đầu.
            </p>
            <p className={styles.contact}>
              <strong>Email:</strong> support@itjob.vn<br />
              <strong>Hotline:</strong> 1900 8888
            </p>
          </div>
          <div className={styles.col}>
            <h4>Về IT Job</h4>
            <ul className={styles.list}>
              <li><Link to={ROUTES.HOME}>Giới thiệu</Link></li>
              <li><Link to={ROUTES.HOME}>Liên hệ</Link></li>
              <li><Link to={ROUTES.HOME}>Góc nghề nghiệp</Link></li>
              <li><Link to={ROUTES.HOME}>Điều khoản sử dụng</Link></li>
              <li><Link to={ROUTES.HOME}>Chính sách bảo mật</Link></li>
            </ul>
          </div>
          <div className={styles.col}>
            <h4>Dành cho ứng viên</h4>
            <ul className={styles.list}>
              <li><Link to={ROUTES.JOBS}>Tìm việc làm nhanh</Link></li>
              <li><Link to={ROUTES.CV_TEMPLATES}>Mẫu CV chuẩn IT</Link></li>
              <li><Link to={ROUTES.INTERVIEW_PRACTICE}>Luyện tập phỏng vấn</Link></li>
              <li><Link to={ROUTES.JOBS_SAVED}>Việc làm đã lưu</Link></li>
              <li><Link to={ROUTES.JOBS_APPLIED}>Việc làm đã ứng tuyển</Link></li>
            </ul>
          </div>
          <div className={styles.col}>
            <h4>Dành cho nhà tuyển dụng</h4>
            <ul className={styles.list}>
              <li><Link to={ROUTES.HOME}>Đăng tuyển dụng mới</Link></li>
              <li><Link to={ROUTES.HOME}>Tìm kiếm ứng viên</Link></li>
              <li><Link to={ROUTES.HOME}>Cổng quản trị doanh nghiệp</Link></li>
            </ul>
          </div>
        </div>
        <div className={styles.bottomBar}>
          <p>© 2026 IT Job. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};
export default Footer;
