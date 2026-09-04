import axios from "axios";
import i18n from "i18next";

const API_BASE_URL = (import.meta.env && import.meta.env.VITE_API_BASE_URL) || "http://localhost:8080/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Gắn token & ngôn ngữ vào header
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    const currentLang = i18n.language || "vi";
    config.headers["Accept-Language"] = currentLang;
    return config;
  },
  (error) => Promise.reject(error)
);

// Xử lý response (Refresh token & Lỗi 403)
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (originalRequest.url.includes("/auth/login") || originalRequest.url.includes("/login")) {
        return Promise.reject(error);
    }

    // Logic Refresh Token khi gặp 401
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem("refreshToken");
        if (!refreshToken) throw new Error("No refresh token");

        const res = await axios.post(`${API_BASE_URL}/auth/refresh`, {
          refreshToken,
        });

        const newAccessToken = res.data.data.accessToken;
        const newRefreshToken = res.data.data.refreshToken;

        localStorage.setItem("accessToken", newAccessToken);
        if (newRefreshToken) {
          localStorage.setItem("refreshToken", newRefreshToken);
        }

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("user");
        window.location.href = "/auth/login";
        return Promise.reject(refreshError);
      }
    }

    if (error.response?.status === 403) {
        const errorCode = error.response?.data?.code;
        
        if (errorCode === "AUTH_004") {
            localStorage.removeItem("accessToken");
            localStorage.removeItem("refreshToken");
            localStorage.removeItem("user");
            window.location.href = "/auth/login";
        }
    }

    return Promise.reject(error);
  }
);

/**
 * Unwraps standard backend responses (ApiResponse / ListDataRes / PageResponse / Arrays)
 * Handles data wrappers, error codes, and attaches pagination metadata to list results.
 */
export const unwrap = (response) => {
  if (!response) return null;
  const body = response.data !== undefined ? response.data : response;
  const payload = body?.data !== undefined ? body.data : (body?.result !== undefined ? body.result : body);

  if (payload && typeof payload === "object") {
    // Case 1: ListDataRes format { list: [...], total, pageNo, pageSize, totalPages }
    if (Array.isArray(payload.list)) {
      const arr = [...payload.list];
      arr.total = payload.total ?? arr.length;
      arr.pageNo = payload.pageNo ?? 1;
      arr.pageSize = payload.pageSize ?? arr.length;
      arr.totalPages = payload.totalPages ?? 1;
      arr.list = payload.list;
      arr.items = payload.list;
      arr.meta = { ...payload };
      return arr;
    }

    // Case 2: PageResponse format { items: [...], totalItems, page, size, totalPages }
    if (Array.isArray(payload.items)) {
      const arr = [...payload.items];
      arr.total = payload.totalItems ?? payload.total ?? arr.length;
      arr.totalItems = payload.totalItems ?? arr.length;
      arr.pageNo = payload.page ?? payload.pageNo ?? 1;
      arr.page = payload.page ?? 1;
      arr.pageSize = payload.size ?? payload.pageSize ?? arr.length;
      arr.size = payload.size ?? arr.length;
      arr.totalPages = payload.totalPages ?? 1;
      arr.items = payload.items;
      arr.list = payload.items;
      arr.meta = { ...payload };
      return arr;
    }
  }

  return payload;
};

export default apiClient;