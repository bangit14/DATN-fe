import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from 'components/common/PrivateRoute';

// Layouts
import MainLayout from 'layouts/MainLayout';
import AuthLayout from 'layouts/AuthLayout';
import StudentLayout from 'layouts/StudentLayout';
import EmployerLayout from 'layouts/EmployerLayout';
import AdminLayout from 'layouts/AdminLayout';

// Common Views
import HomePage from 'views/common/HomePage';
import CompanyList from 'views/common/CompanyList';
import InterviewPractice from 'views/common/InterviewPractice';

// Auth Views
import Login from 'views/auth/Login';
import Register from 'views/auth/Register';
import ForgotPassword from 'views/auth/ForgotPassword';

// Student Views
import JobList from 'views/student/JobList';
import StudentJobDetail from 'views/student/JobDetail';
import AppliedJobs from 'views/student/AppliedJobs';
import StudentProfile from 'views/student/StudentProfile';
import CVManagement from 'views/student/CVManagement';
import PublicStudentProfile from 'views/student/PublicStudentProfile';
import CVTemplates from 'views/student/CVTemplates';
import CVBuilder from 'views/student/CVBuilder';
import MyOnlineCVs from 'views/student/MyOnlineCVs';
import JobInvitations from 'views/student/JobInvitations';
import AccountSettings from 'views/student/AccountSettings';

// Employer Views
import EmployerDashboard from 'views/employer/Dashboard';
import EmployerOnboarding from 'views/employer/EmployerOnboarding';
import EmployerProfile from 'views/employer/EmployerProfile';
import CreateJob from 'views/employer/CreateJob';
import MyJobs from 'views/employer/MyJobs';
import PostApplications from 'views/employer/PostApplications';
import CandidateDetail from 'views/employer/CandidateDetail';
import JobEdit from 'views/employer/JobEdit';
import EmployerJobDetail from 'views/employer/JobDetail';

// Admin Views
import AdminDashboard from 'views/admin/AdminDashboard';
import UserTables from 'views/admin/UserTables';
import JobPostManagement from 'views/admin/JobPostManagement';
import AdminJobApproval from 'views/admin/AdminJobApproval';
import AdminRejectedHiddenJobsTable from 'views/admin/AdminRejectedHiddenJobsTable';
import SkillManagement from 'views/admin/SkillManagement';
import Settings from 'views/admin/Settings';

export const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Auth Routes */}
        <Route path="/auth" element={<AuthLayout />}>
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgotpassword" element={<ForgotPassword />} />
          <Route index element={<Navigate to="/auth/login" replace />} />
        </Route>

        {/* Student Protected Routes */}
        <Route element={<PrivateRoute allowedRoles={['STUDENT']} />}>
          <Route path="/student" element={<StudentLayout />}>
            <Route path="profile" element={<StudentProfile />} />
            <Route path="cv-management" element={<CVManagement />} />
            <Route path="cv-templates" element={<CVTemplates />} />
            <Route path="cv-builder" element={<CVBuilder />} />
            <Route path="my-cvs" element={<MyOnlineCVs />} />
            <Route path="jobs" element={<JobList />} />
            <Route path="jobs/:id" element={<StudentJobDetail />} />
            <Route path="my-applications" element={<AppliedJobs />} />
            <Route path="job-invitations" element={<JobInvitations />} />
            <Route path="settings" element={<AccountSettings />} />
            <Route index element={<Navigate to="/student/jobs" replace />} />
          </Route>
        </Route>

        {/* Employer Protected Routes */}
        <Route element={<PrivateRoute allowedRoles={['EMPLOYER']} />}>
          <Route path="/employer" element={<EmployerLayout />}>
            <Route path="dashboard" element={<EmployerDashboard />} />
            <Route path="onboarding" element={<EmployerOnboarding />} />
            <Route path="profile" element={<EmployerProfile />} />
            <Route path="create-job" element={<CreateJob />} />
            <Route path="my-jobs" element={<MyJobs />} />
            <Route path="posts/:postId/applications" element={<PostApplications />} />
            <Route path="candidates/:id" element={<CandidateDetail />} />
            <Route path="jobs/:id/edit" element={<JobEdit />} />
            <Route path="jobs/:id" element={<EmployerJobDetail />} />
            <Route index element={<Navigate to="/employer/dashboard" replace />} />
          </Route>
        </Route>

        {/* Admin Protected Routes */}
        <Route element={<PrivateRoute allowedRoles={['SYSTEM_ADMIN', 'ADMIN']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<UserTables />} />
            <Route path="job-posts" element={<JobPostManagement />} />
            <Route path="job-approval" element={<AdminJobApproval />} />
            <Route path="job-hidden" element={<AdminRejectedHiddenJobsTable />} />
            <Route path="skills" element={<SkillManagement />} />
            <Route path="settings" element={<Settings />} />
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
          </Route>
        </Route>

        {/* Main / Public Routes */}
        <Route path="/" element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="companies" element={<CompanyList />} />
          <Route path="interview-practice" element={<InterviewPractice />} />
          <Route path="jobs" element={<JobList />} />
          <Route path="jobs/:id" element={<StudentJobDetail />} />
          <Route path="p/:id" element={<PublicStudentProfile />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
