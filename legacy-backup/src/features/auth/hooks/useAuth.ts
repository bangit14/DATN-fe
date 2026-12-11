import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../../../store';
import { loginThunk, registerThunk, logoutThunk, clearError } from '../authSlice';
import type { LoginRequest, RegisterRequest } from '../types/auth.types';

export const useAuth = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user, loading, error, isAuthenticated } = useSelector((state: RootState) => state.auth);

  const login = async (data: LoginRequest) => {
    return dispatch(loginThunk(data)).unwrap();
  };

  const register = async (data: RegisterRequest) => {
    return dispatch(registerThunk(data)).unwrap();
  };

  const logout = async () => {
    return dispatch(logoutThunk()).unwrap();
  };

  const resetError = () => {
    dispatch(clearError());
  };

  return {
    user,
    loading,
    error,
    isAuthenticated,
    login,
    register,
    logout,
    resetError,
  };
};
export default useAuth;
