import { apiClient } from '../client';
import { ENDPOINTS } from '../endpoints';
import type {
  RegisterRequest,
  LoginRequest,
  RefreshTokenRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ChangePasswordRequest,
  VerifyEmailRequest,
  AuthResponse,
  MessageResponse,
} from '../../features/auth/types/auth.types';

export const authService = {
  register: async (data: RegisterRequest): Promise<MessageResponse> => {
    const response = await apiClient.post<MessageResponse>(ENDPOINTS.AUTH.REGISTER, data);
    return response.data;
  },

  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>(ENDPOINTS.AUTH.LOGIN, data);
    return response.data;
  },

  refreshToken: async (data: RefreshTokenRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>(ENDPOINTS.AUTH.REFRESH, data);
    return response.data;
  },

  logout: async (refreshToken?: string): Promise<MessageResponse> => {
    const response = await apiClient.post<MessageResponse>(
      ENDPOINTS.AUTH.LOGOUT,
      null,
      { params: refreshToken ? { refreshToken } : undefined }
    );
    return response.data;
  },

  verifyEmail: async (data: VerifyEmailRequest): Promise<MessageResponse> => {
    const response = await apiClient.post<MessageResponse>(ENDPOINTS.AUTH.VERIFY_EMAIL, data);
    return response.data;
  },

  resendVerification: async (email: string): Promise<MessageResponse> => {
    const response = await apiClient.post<MessageResponse>(
      ENDPOINTS.AUTH.RESEND_VERIFICATION,
      null,
      { params: { email } }
    );
    return response.data;
  },

  forgotPassword: async (data: ForgotPasswordRequest): Promise<MessageResponse> => {
    const response = await apiClient.post<MessageResponse>(ENDPOINTS.AUTH.FORGOT_PASSWORD, data);
    return response.data;
  },

  resetPassword: async (data: ResetPasswordRequest): Promise<MessageResponse> => {
    const response = await apiClient.post<MessageResponse>(ENDPOINTS.AUTH.RESET_PASSWORD, data);
    return response.data;
  },

  changePassword: async (data: ChangePasswordRequest): Promise<MessageResponse> => {
    const response = await apiClient.post<MessageResponse>(ENDPOINTS.AUTH.CHANGE_PASSWORD, data);
    return response.data;
  },
};
