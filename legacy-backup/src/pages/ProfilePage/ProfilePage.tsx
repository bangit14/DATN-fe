import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { FileText, UploadCloud, Trash2, Eye } from 'lucide-react';
import styles from './ProfilePage.module.css';

interface CVItem {
  id: string;
  name: string;
  size: string;
  uploadedDate: string;
}

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'personal';

  // Personal profile states
  const [fullName, setFullName] = useState(() => {
    return localStorage.getItem('temp_fullName') || (user?.email ? user.email.split('@')[0] : 'Người dùng PTIT');
  });
  const [phone, setPhone] = useState('0987654321');
  const [location, setLocation] = useState('Hà Nội');
  const [bio, setBio] = useState('Sinh viên đại học Học viện Công nghệ Bưu chính Viễn thông. Đam mê lập trình phát triển phần mềm.');
  const [profileSuccessMsg, setProfileSuccessMsg] = useState('');

  // CV Upload states
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [cvList, setCvList] = useState<CVItem[]>(() => {
    const cached = localStorage.getItem('user_cvs');
    if (cached) return JSON.parse(cached);
    return [
      { id: 'cv-1', name: 'CV_NguyenVanA_SoftwareEngineer.pdf', size: '1.2 MB', uploadedDate: '16/07/2026' }
    ];
  });
  const [cvSuccessMsg, setCvSuccessMsg] = useState('');

  // Password change states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  useEffect(() => {
    localStorage.setItem('user_cvs', JSON.stringify(cvList));
  }, [cvList]);

  // Tab change
  const handleTabChange = (tab: string) => {
    setSearchParams({ tab });
    setProfileSuccessMsg('');
    setCvSuccessMsg('');
    setPasswordError('');
    setPasswordSuccess('');
  };

  // Personal Info Form Submit
  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('temp_fullName', fullName);
    setProfileSuccessMsg('Cập nhật thông tin cá nhân thành công!');
    setTimeout(() => setProfileSuccessMsg(''), 3000);
  };

  // Simulated CV Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      const newCv: CVItem = {
        id: `cv-${Date.now()}`,
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        uploadedDate: new Date().toLocaleDateString('vi-VN')
      };
      setCvList([...cvList, newCv]);
      setCvSuccessMsg(`Tải lên thành công CV: ${file.name}`);
      setTimeout(() => setCvSuccessMsg(''), 4000);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleDeleteCv = (id: string) => {
    const updated = cvList.filter(cv => cv.id !== id);
    setCvList(updated);
  };

  // Password Submit
  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!currentPassword) {
      setPasswordError('Mật khẩu hiện tại không được để trống.');
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError('Mật khẩu mới phải dài tối thiểu 8 ký tự.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('Mật khẩu nhập lại không trùng khớp.');
      return;
    }

    setPasswordSuccess('Đổi mật khẩu thành công! Hãy dùng mật khẩu mới từ lần đăng nhập sau.');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setTimeout(() => setPasswordSuccess(''), 4000);
  };

  return (
    <div className={styles.container}>
      {/* Header section */}
      <div className={styles.headerSection}>
        <h1 className={styles.title}>Quản lý tài khoản</h1>
        <p className={styles.subtitle}>Thiết lập thông tin cá nhân, cập nhật CV ứng tuyển và quản lý chế độ bảo mật.</p>
      </div>

      {/* Tab bar */}
      <div className={styles.tabBar}>
        <button 
          className={`${styles.tabBtn} ${activeTab === 'personal' ? styles.activeTab : ''}`}
          onClick={() => handleTabChange('personal')}
        >
          Thông tin cá nhân
        </button>
        <button 
          className={`${styles.tabBtn} ${activeTab === 'cv' ? styles.activeTab : ''}`}
          onClick={() => handleTabChange('cv')}
        >
          CV của tôi ({cvList.length})
        </button>
        <button 
          className={`${styles.tabBtn} ${activeTab === 'password' ? styles.activeTab : ''}`}
          onClick={() => handleTabChange('password')}
        >
          Đổi mật khẩu
        </button>
      </div>

      {/* Tab 1: Personal Info */}
      {activeTab === 'personal' && (
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Thông tin tài khoản ứng viên</h3>
          
          {profileSuccessMsg && (
            <div className={`${styles.statusMessage} ${styles.statusSuccess}`}>
              {profileSuccessMsg}
            </div>
          )}

          <form onSubmit={handleProfileSubmit} className={styles.form}>
            <div className={styles.formRow}>
              <div className={styles.inputGroup}>
                <label>Họ và tên</label>
                <input 
                  type="text" 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
              <div className={styles.inputGroup}>
                <label>Địa chỉ Email (Không được đổi)</label>
                <input 
                  type="email" 
                  value={user?.email || ''} 
                  disabled 
                  style={{ background: '#f1f5f9', cursor: 'not-allowed' }}
                />
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.inputGroup}>
                <label>Số điện thoại</label>
                <input 
                  type="tel" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0987654321"
                />
              </div>
              <div className={styles.inputGroup}>
                <label>Địa điểm</label>
                <input 
                  type="text" 
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Hà Nội"
                />
              </div>
            </div>

            <div className={styles.textareaGroup}>
              <label>Giới thiệu bản thân</label>
              <textarea 
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Mô tả kỹ năng, mục tiêu nghề nghiệp ngắn hạn của bạn..."
              />
            </div>

            <button type="submit" className={styles.submitBtn}>
              Cập nhật hồ sơ
            </button>
          </form>
        </div>
      )}

      {/* Tab 2: My CVs */}
      {activeTab === 'cv' && (
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Quản lý CV & Cover letter ứng tuyển</h3>

          {cvSuccessMsg && (
            <div className={`${styles.statusMessage} ${styles.statusSuccess}`}>
              {cvSuccessMsg}
            </div>
          )}

          {/* Upload Area */}
          <div className={styles.uploadZone} onClick={triggerFileSelect}>
            <input 
              type="file" 
              ref={fileInputRef}
              className={styles.fileInputHidden}
              accept=".pdf,.doc,.docx"
              onChange={handleFileUpload}
            />
            <UploadCloud className={styles.uploadIcon} size={40} style={{ margin: '0 auto 1rem auto' }} />
            <h4>Tải lên CV mới của bạn</h4>
            <p>Hỗ trợ định dạng PDF, DOC, DOCX. Dung lượng tối đa 5MB.</p>
          </div>

          {/* CV list */}
          <div className={styles.cvList}>
            {cvList.map((cv) => (
              <div key={cv.id} className={styles.cvCard}>
                <div className={styles.cvCardLeft}>
                  <div className={styles.fileIconWrapper}>
                    <FileText size={20} />
                  </div>
                  <div className={styles.fileDetails}>
                    <h5>{cv.name}</h5>
                    <p>Dung lượng: {cv.size} | Ngày tải lên: {cv.uploadedDate}</p>
                  </div>
                </div>
                <div className={styles.cvCardRight}>
                  <button className={styles.viewBtn}>
                    <Eye size={14} style={{ marginRight: '4px' }} /> Xem
                  </button>
                  <button 
                    className={styles.deleteBtn}
                    onClick={() => handleDeleteCv(cv.id)}
                  >
                    <Trash2 size={14} style={{ marginRight: '4px' }} /> Xóa
                  </button>
                </div>
              </div>
            ))}

            {cvList.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 0' }}>
                Chưa có CV nào được tải lên. Hãy tải lên CV đầu tiên của bạn!
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Change Password */}
      {activeTab === 'password' && (
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Thay đổi mật khẩu tài khoản</h3>

          {passwordError && (
            <div className={`${styles.statusMessage} ${styles.statusError}`}>
              {passwordError}
            </div>
          )}

          {passwordSuccess && (
            <div className={`${styles.statusMessage} ${styles.statusSuccess}`}>
              {passwordSuccess}
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className={styles.form}>
            <div className={styles.inputGroup}>
              <label>Mật khẩu hiện tại</label>
              <input 
                type="password" 
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Nhập mật khẩu đang dùng"
                required
              />
            </div>
            
            <div className={styles.formRow}>
              <div className={styles.inputGroup}>
                <label>Mật khẩu mới</label>
                <input 
                  type="password" 
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Tối thiểu 8 ký tự"
                  required
                />
              </div>
              <div className={styles.inputGroup}>
                <label>Xác nhận mật khẩu mới</label>
                <input 
                  type="password" 
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Nhập lại mật khẩu mới"
                  required
                />
              </div>
            </div>

            <button type="submit" className={styles.submitBtn}>
              Lưu mật khẩu mới
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
export default ProfilePage;
