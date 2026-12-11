import type { UserModel, UserRole } from '../../../types/models/user.model';

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword:  string;
  newPassword: string;
}

export interface VerifyEmailRequest {
  token: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  account: UserModel;
}

export interface MessageResponse {
  message: string;
}

export interface CreateCompanyRequest {
  name: string;
  description?: string;
  website?: string;
  address?: string;
  industry?: string;
  companySize?: string;
  taxCode?: string;
}

export interface HrCompanyResponse {
  id: string;
  name: string;
  description: string;
  website: string;
  logoUrl: string;
  address: string;
  industry: string;
  companySize: string;
  verifiedStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  taxCode: string;
}
