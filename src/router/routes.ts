export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  JOBS: '/jobs',
  JOBS_SAVED: '/jobs/saved',
  JOBS_APPLIED: '/jobs/applied',
  JOB_DETAIL: (id: string) => `/jobs/${id}`,
  PROFILE: '/profile',
  ROOT: '/',
  HR_APPROVAL: '/hr/approval',
};
