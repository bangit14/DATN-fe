import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from 'components/common/PrivateRoute';

// Layouts
import MainLayout from 'layouts/MainLayout';
import AuthLayout from 'layouts/AuthLayout';
import EmployerAuthLayout from 'layouts/EmployerAuthLayout';
import CandidateLayout from 'layouts/CandidateLayout';
import EmployerLayout from 'layouts/EmployerLayout';
import AdminLayout from 'layouts/AdminLayout';

// Common Views
import HomePage from 'views/common/HomePage';
import CompanyList from 'views/common/CompanyList';
import CreateCV from 'views/common/CreateCV';
import JobDirectory from 'views/directory/JobDirectory';

// Auth Views
import Login from 'views/auth/Login';
import EmployerLogin from 'views/auth/EmployerLogin';
import Register from 'views/auth/Register';
import ForgotPassword from 'views/auth/ForgotPassword';
import AcceptInvitation from 'views/auth/AcceptInvitation';

// Candidate Views
import CandidateDashboard from 'views/candidate/CandidateDashboard';
import JobList from 'views/candidate/JobList';
import CandidateJobDetail from 'views/candidate/JobDetail';
import AppliedJobs from 'views/candidate/AppliedJobs';
import CandidateProfile from 'views/candidate/CandidateProfile';
import CVManagement from 'views/candidate/CVManagement';
import PublicCandidateProfile from 'views/candidate/PublicCandidateProfile';
import CVTemplates from 'views/candidate/CVTemplates';
import CVBuilder from 'views/candidate/CVBuilder';
import MyOnlineCVs from 'views/candidate/MyOnlineCVs';
import JobInvitations from 'views/candidate/JobInvitations';
import EmailSubscriptions from 'views/candidate/EmailSubscriptions';
import Notifications from 'views/candidate/Notifications';
import AccountSettings from 'views/candidate/AccountSettings';

// Employer Views
import EmployerDashboard from 'views/employer/Dashboard';
import EmployerCompanyManagement from 'views/employer/EmployerCompanyManagement';
import CreateJob from 'views/employer/CreateJob';
import MyJobs from 'views/employer/MyJobs';
import CandidatesManagement from 'views/employer/CandidatesManagement';
import TalentPool from 'views/employer/TalentPool';
import EmployerAnalytics from 'views/employer/EmployerAnalytics';
import CandidateDetail from 'views/employer/CandidateDetail';
import JobEdit from 'views/employer/JobEdit';
import EmployerJobDetail from 'views/employer/JobDetail';

// Admin Views
import AdminDashboard from 'views/admin/AdminDashboard';
import UserTables from 'views/admin/UserTables';
import JobPostManagement from 'views/admin/JobPostManagement';
import AdminRejectedHiddenJobsTable from 'views/admin/AdminRejectedHiddenJobsTable';
import SkillManagement from 'views/admin/SkillManagement';
import Settings from 'views/admin/Settings';
import AdminLogin from 'views/admin/AdminLogin';

export const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Dedicated Admin Login (Standalone) */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Employer authentication is intentionally isolated from the candidate website. */}
        <Route element={<EmployerAuthLayout />}>
          <Route path="/employer/login" element={<EmployerLogin />} />
        </Route>

        {/* Public Accept Invitation */}
        <Route path="/accept-invitation" element={<AcceptInvitation />} />

        {/* Auth Routes */}
        <Route path="/auth" element={<AuthLayout />}>
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgotpassword" element={<ForgotPassword />} />
          <Route path="accept-invitation" element={<AcceptInvitation />} />
          <Route index element={<Navigate to="/auth/login" replace />} />
        </Route>

        {/* Candidate Protected Routes */}
        <Route element={<PrivateRoute allowedRoles={['CANDIDATE', 'STUDENT']} />}>
          {/* Standalone Fullscreen Studio Pages */}
          <Route path="/candidate/cv-templates" element={<CVTemplates />} />
          <Route path="/candidate/cv-builder" element={<CVBuilder />} />

          <Route path="/profile" element={<CandidateLayout />}>
            <Route index element={<CandidateProfile />} />
          </Route>
          <Route path="/candidate" element={<CandidateLayout />}>
            <Route path="dashboard" element={<CandidateDashboard />} />
            <Route path="overview" element={<CandidateDashboard />} />
            <Route path="profile" element={<Navigate to="/profile" replace />} />
            <Route path="cv-management" element={<CVManagement />} />
            <Route path="my-cvs" element={<MyOnlineCVs />} />
            <Route path="jobs" element={<JobList />} />
            <Route path="jobs/:id" element={<CandidateJobDetail />} />
            <Route path="my-applications" element={<AppliedJobs />} />
            <Route path="job-invitations" element={<JobInvitations />} />
            <Route path="email-subscriptions" element={<EmailSubscriptions />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="settings" element={<AccountSettings />} />
            <Route index element={<Navigate to="/candidate/dashboard" replace />} />
          </Route>

          {/* Legacy /student route aliases redirecting to /candidate */}
          <Route path="/student/*" element={<Navigate to="/candidate" replace />} />
        </Route>

        {/* Employer Protected Routes */}
        <Route element={<PrivateRoute allowedRoles={['EMPLOYER']} />}>
          <Route path="/employer" element={<EmployerLayout />}>
            <Route path="dashboard" element={<EmployerDashboard />} />
            <Route path="company-settings" element={<EmployerCompanyManagement />} />
            <Route path="profile" element={<Navigate to="/employer/company-settings" replace />} />
            <Route path="create-job" element={<CreateJob />} />
            <Route path="my-jobs" element={<MyJobs />} />
            <Route path="candidates" element={<CandidatesManagement />} />
            <Route path="posts/:postId/applications" element={<CandidatesManagement />} />
            <Route path="talent-pool" element={<TalentPool />} />
            <Route path="analytics" element={<EmployerAnalytics />} />
            <Route path="candidates/:id" element={<CandidateDetail />} />
            <Route path="jobs/:id/edit" element={<JobEdit />} />
            <Route path="jobs/:id" element={<EmployerJobDetail />} />
            <Route index element={<Navigate to="/employer/dashboard" replace />} />
          </Route>
        </Route>

        {/* Admin Protected Routes */}
        <Route element={<PrivateRoute allowedRoles={['SUPER_ADMIN', 'SYSTEM_ADMIN', 'ADMIN']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<UserTables />} />
            <Route path="job-posts" element={<JobPostManagement />} />
            <Route path="job-hidden" element={<AdminRejectedHiddenJobsTable />} />
            <Route path="skills" element={<SkillManagement />} />
            <Route path="settings" element={<Settings />} />
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
          </Route>
        </Route>

        {/* Public CV template studio */}
        <Route path="/cv-templates/studio" element={<CVTemplates />} />

        {/* Main / Public Routes */}
        <Route path="/" element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="companies" element={<CompanyList />} />
          <Route path="create-cv" element={<Navigate to="/cv-templates" replace />} />
          <Route path="cv-templates" element={<CreateCV />} />
          <Route path="jobs" element={<JobList />} />
          <Route path="jobs/:id" element={<CandidateJobDetail />} />
          <Route path="job-directory" element={<Navigate to="/job-directory/skills" replace />} />
          <Route path="job-directory/:category" element={<JobDirectory />} />
          <Route path="it-jobs/*" element={<Navigate to="/job-directory/skills" replace />} />
          <Route path="p/:id" element={<PublicCandidateProfile />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
