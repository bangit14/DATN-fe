import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ROUTES } from './routes';
import { PublicRoute } from './PublicRoute';
import { PrivateRoute } from './PrivateRoute';
import { HomePage } from '../pages/HomePage/HomePage';
import { LoginPage } from '../pages/LoginPage/LoginPage';
import { RegisterPage } from '../pages/RegisterPage/RegisterPage';
import { JobListPage } from '../pages/JobListPage/JobListPage';
import { JobDetailPage } from '../pages/JobDetailPage/JobDetailPage';
import { ProfilePage } from '../pages/ProfilePage/ProfilePage';
import { HrApprovalPage } from '../pages/HrApprovalPage/HrApprovalPage';

export const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Guest only routes */}
        <Route element={<PublicRoute />}>
          <Route path={ROUTES.LOGIN} element={<LoginPage />} />
          <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
        </Route>

        {/* Private Routes */}
        <Route element={<PrivateRoute />}>
          <Route path={ROUTES.JOBS} element={<JobListPage />} />
          <Route path={ROUTES.JOB_DETAIL(':id')} element={<JobDetailPage />} />
          <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
          <Route path={ROUTES.HR_APPROVAL} element={<HrApprovalPage />} />
        </Route>

        {/* Public Landing Page */}
        <Route path={ROUTES.HOME} element={<HomePage />} />

        {/* Fallbacks */}
        <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
