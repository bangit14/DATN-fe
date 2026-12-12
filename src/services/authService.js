import apiClient, { setAccessToken, getAccessToken, refreshAccessToken } from "./apiClient";

const AUTH_URL = "/auth";

// Login. role = the login page's role (CANDIDATE, EMPLOYER, ADMIN): the backend refuses an account of another role.
const loginWithApi = async (email, password, role = "CANDIDATE") => {
  const response = await apiClient.post(`${AUTH_URL}/login`, {
    email,
    password,
    role,
  });

  const authData = response.data.data;

  const user = {
    userId: authData.userId,
    email,
    role: authData.role,
    fullName: authData.fullName,
    avatar: authData.avatar || null,
  };

  setAccessToken(authData.accessToken);
  localStorage.setItem("user", JSON.stringify(user));

  return { user };
};

// Register
const registerWithApi = async (userData) => {
  const response = await apiClient.post(`${AUTH_URL}/register`, userData);
  const authData = response.data.data;

  setAccessToken(authData.accessToken);

  const user = {
    userId: authData.userId,
    email: userData.email,
    role: authData.role,
    fullName: userData.fullName,
  };

  localStorage.setItem("user", JSON.stringify(user));
  return { user };
};

// Google Auth (Login or Auto-Register)
const googleLoginWithApi = async (idToken, role = "CANDIDATE") => {
  const response = await apiClient.post(`${AUTH_URL}/google`, {
    idToken,
    role,
  });

  const authData = response.data.data;

  const user = {
    userId: authData.userId,
    role: authData.role,
    fullName: authData.fullName,
  };

  setAccessToken(authData.accessToken);
  localStorage.setItem("user", JSON.stringify(user));

  return { user };
};

const logoutWithApi = async () => {
  try {
    await apiClient.post(`${AUTH_URL}/logout`); // the cookie identifies the session to revoke
  } catch (err) {
    console.error("Logout API error:", err);
  } finally {
    setAccessToken(null);
    localStorage.removeItem("user");
    window.location.href = "/auth/login";
  }
};

// --- Change Password ---
const changePassword = async (data) => {
    return await apiClient.post(`${AUTH_URL}/change-password`, data);
};

const authService = {
  login: loginWithApi,
  register: registerWithApi,
  googleLogin: googleLoginWithApi,
  logout: logoutWithApi,
  changePassword: changePassword,

  // Safe get user
  getCurrentUser: () => {
    const userStr = localStorage.getItem("user");
    if (!userStr || userStr === "undefined") return null;
    try {
      return JSON.parse(userStr);
    } catch (err) {
      localStorage.removeItem("user");
      return null;
    }
  },

  isAuthenticated: () => {
    return !!getAccessToken();
  },

  /** On page load: trade the HttpOnly cookie for a fresh in-memory access token. */
  restoreSession: async () => {
    // tokens used to live in localStorage; drop any leftovers from older versions
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    if (!localStorage.getItem("user")) return false;
    try {
      await refreshAccessToken();
      return true;
    } catch {
      localStorage.removeItem("user");
      setAccessToken(null);
      return false;
    }
  },

  hasRole: (role) => {
    const userStr = localStorage.getItem("user");
    if (!userStr) return false;
    try {
      const user = JSON.parse(userStr);
      return user.role === role;
    } catch (e) {
      return false;
    }
  },

  // 1. Quản lý tài khoản & công ty: Kích hoạt tài khoản qua invitation_tokens
  verifyInvitationToken: async (token) => {
    try {
      const response = await apiClient.get(`${AUTH_URL}/invitations/verify`, {
        params: { token }
      });
      return response.data?.data || response.data;
    } catch (e) {
      throw e; // never fabricate an invitation when verification fails
    }
  },

  acceptInvitation: async ({ token, password, fullName, phone }) => {
    const response = await apiClient.post(`${AUTH_URL}/invitations/accept`, {
      token,
      password,
      fullName,
      phone
    });
    return response.data?.data || response.data;
  }
};

export default authService;