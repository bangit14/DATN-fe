import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';

export default function PrivateRoute({ allowedRoles, children = null }) {
    const { isLoggedIn, user, isLoading } = useAuth();
    const { t } = useTranslation();

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <i className="fas fa-spinner fa-spin text-4xl text-emerald-500"></i>
                <p className="ml-3 text-lg">{t('loading', 'Đang tải...')}</p>
            </div>
        );
    }
    
    if (!isLoggedIn) {
        return <Navigate to="/auth/login" replace />;
    }

    const userRole = user?.role?.toUpperCase(); 
    
    if (allowedRoles && !allowedRoles.includes(userRole)) {
        alert(t('access_forbidden', 'Bạn không có quyền truy cập trang này.'));
        return <Navigate to="/" replace />;
    }
    
    return children ? children : <Outlet />;
}
