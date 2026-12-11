export const ENDPOINTS = {
  AUTH: {
    REGISTER: '/api/auth/register',
    LOGIN: '/api/auth/login',
    REFRESH: '/api/auth/refresh',
    LOGOUT: '/api/auth/logout',
    VERIFY_EMAIL: '/api/auth/verify-email',
    RESEND_VERIFICATION: '/api/auth/resend-verification',
    FORGOT_PASSWORD: '/api/auth/forgot-password',
    RESET_PASSWORD: '/api/auth/reset-password',
    CHANGE_PASSWORD: '/api/auth/change-password',
    OAUTH2_GOOGLE: '/api/auth/oauth2/google',
  },
  USER: {
    PROFILE: '/api/users/profile',
  },
  COMPANY: {
    CREATE: '/api/companies',
    DETAIL: (id: string) => `/api/companies/${id}`,
    LIST: '/api/companies',
  },
  JOB: {
    LIST: '/api/jobs',
    DETAIL: (id: string) => `/api/jobs/${id}`,
  },
};
