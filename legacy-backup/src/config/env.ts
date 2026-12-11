export const ENV = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  OAUTH2_REDIRECT_URI: import.meta.env.VITE_OAUTH2_REDIRECT_URI || 'http://localhost:5173/oauth2/redirect',
};
