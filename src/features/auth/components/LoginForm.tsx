import React, { useState } from 'react';
import { Mail, Lock } from 'lucide-react';
import { Input } from '../../../components/common/Input';
import { Button } from '../../../components/common/Button';
import { useAuth } from '../hooks/useAuth';

export const LoginForm: React.FC = () => {
  const { login, loading, error: authError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!email) newErrors.email = 'Email không được để trống';
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Email không đúng định dạng';
    if (!password) newErrors.password = 'Mật khẩu không được để trống';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await login({ email, password });
    } catch {
      // Error is caught and stored in redux state
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ width: '100%' }}>
      {authError && (
        <div style={{ 
          color: '#ef4444', 
          backgroundColor: 'rgba(239, 68, 68, 0.1)', 
          padding: '0.75rem', 
          borderRadius: '6px', 
          marginBottom: '1.25rem', 
          fontSize: '0.875rem', 
          border: '1px solid rgba(239, 68, 68, 0.2)',
          textAlign: 'left'
        }}>
          {authError}
        </div>
      )}
      <Input
        label="Địa chỉ Email"
        type="email"
        placeholder="email@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
        icon={<Mail size={18} />}
        required
      />
      <Input
        label="Mật khẩu"
        type="password"
        placeholder="••••••••"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={errors.password}
        icon={<Lock size={18} />}
        required
      />
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1.5rem' }}>
        <a href="#forgot" style={{ color: 'var(--primary)', fontSize: '0.875rem', textDecoration: 'none', fontWeight: 600 }}>
          Quên mật khẩu?
        </a>
      </div>
      <Button type="submit" isLoading={loading} fullWidth>
        Đăng nhập
      </Button>
    </form>
  );
};
export default LoginForm;
