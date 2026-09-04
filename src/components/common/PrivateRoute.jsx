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
        if (allowedRoles && allowedRoles.some(r => r.includes('ADMIN'))) {
            return <Navigate to="/admin/login" replace />;
        }
        return <Navigate to="/auth/login" replace />;
    }

    const userRole = user?.role?.toUpperCase(); 
    
    if (allowedRoles && !allowedRoles.includes(userRole)) {
        // Admin accounts should strictly stay in Admin portal
        if (['SUPER_ADMIN', 'ADMIN', 'SYSTEM_ADMIN'].includes(userRole)) {
            return <Navigate to="/admin/dashboard" replace />;
        }
        // Employer accounts redirect to employer dashboard
        if (userRole === 'EMPLOYER') {
            return <Navigate to="/employer/dashboard" replace />;
        }
        return <Navigate to="/" replace />;
    }
    
    return children ? children : <Outlet />;
}
