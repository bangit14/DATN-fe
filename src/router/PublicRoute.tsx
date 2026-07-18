import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../features/auth/hooks/useAuth';
import { ROUTES } from './routes';

export const PublicRoute: React.FC = () => {
  const { isAuthenticated } = useAuth();
  
  return isAuthenticated ? <Navigate to={ROUTES.JOBS} replace /> : <Outlet />;
};
export default PublicRoute;
