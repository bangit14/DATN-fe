import React from 'react';
import { useAuth } from '../../features/auth/hooks/useAuth';

export const JobListPage: React.FC = () => {
  const { logout, user } = useAuth();
  return (
    <div style={{ padding: '3rem', maxWidth: '800px', margin: '0 auto', color: 'var(--text-main)', fontFamily: 'sans-serif' }}>
      <div style={{ background: '#ffffff', padding: '2rem', borderRadius: '12px', border: '1px solid var(--border-color)', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
        <h1 style={{ margin: '0 0 1rem 0', color: '#00b14f' }}>Bảng điều khiển Tìm việc</h1>
        <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>Chào mừng bạn quay lại, <strong>{user?.email}</strong>!</p>
        <p style={{ color: 'var(--text-muted)' }}>Vai trò: <span style={{ background: '#e6f7ed', color: '#00b14f', padding: '0.2rem 0.6rem', borderRadius: '9999px', fontSize: '0.85rem', fontWeight: 600 }}>{user?.role}</span></p>
        <button 
          onClick={logout} 
          style={{ 
            marginTop: '2rem', 
            padding: '0.75rem 1.5rem', 
            background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', 
            color: '#fff', 
            border: 'none', 
            borderRadius: '6px', 
            cursor: 'pointer',
            fontWeight: 'bold',
            boxShadow: '0 4px 6px rgba(239, 68, 68, 0.2)'
          }}
        >
          Đăng xuất
        </button>
      </div>
    </div>
  );
};
export default JobListPage;
