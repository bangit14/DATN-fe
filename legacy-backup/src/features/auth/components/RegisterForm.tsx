import React, { useState } from 'react';
import { Mail, Lock, User } from 'lucide-react';
import { Input } from '../../../components/common/Input';
import { Button } from '../../../components/common/Button';
import { useAuth } from '../hooks/useAuth';
import type { UserRole } from '../../../types/models/user.model';

interface RegisterFormProps {
  onSuccess?: () => void;
}

export const RegisterForm: React.FC<RegisterFormProps> = ({ onSuccess }) => {
  const { register, loading, error: authError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>('CANDIDATE');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [registered, setRegistered] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!fullName) newErrors.fullName = 'Full Name is required';
    if (!email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Email is invalid';
    if (!password) newErrors.password = 'Password is required';
    else if (password.length < 8) newErrors.password = 'Password must be at least 8 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await register({ email, password, fullName, role });
      setRegistered(true);
      if (onSuccess) onSuccess();
    } catch {
      // Error handled by Redux auth state
    }
  };

  if (registered) {
    return (
      <div style={{ textAlign: 'center', color: '#f8fafc', padding: '1rem' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✉️</div>
        <h3 style={{ color: '#10b981', marginBottom: '1rem', fontSize: '1.25rem' }}>Verify your email</h3>
        <p style={{ color: '#94a3b8', fontSize: '0.95rem', lineHeight: '1.6', margin: '0 0 1.5rem 0' }}>
          We have sent a verification link to <strong>{email}</strong>. Please check your inbox and confirm your address to complete registration.
        </p>
      </div>
    );
  }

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
        label="Full Name"
        type="text"
        placeholder="John Doe"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        error={errors.fullName}
        icon={<User size={18} />}
        required
      />
      <Input
        label="Email Address"
        type="email"
        placeholder="john.doe@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
        icon={<Mail size={18} />}
        required
      />
      <Input
        label="Password"
        type="password"
        placeholder="At least 8 characters"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={errors.password}
        icon={<Lock size={18} />}
        required
      />
      <div style={{ marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', textAlign: 'left' }}>
        <label style={{ fontSize: '0.875rem', fontWeight: 500, color: '#94a3b8' }}>Register As</label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <button
            type="button"
            onClick={() => setRole('CANDIDATE')}
            style={{
              padding: '0.75rem',
              borderRadius: '8px',
              border: `1px solid ${role === 'CANDIDATE' ? 'hsl(244, 75%, 60%)' : 'rgba(255, 255, 255, 0.08)'}`,
              background: role === 'CANDIDATE' ? 'rgba(99, 102, 241, 0.12)' : 'rgba(255, 255, 255, 0.02)',
              color: role === 'CANDIDATE' ? '#f8fafc' : '#94a3b8',
              cursor: 'pointer',
              fontWeight: 600,
              transition: 'all 0.2s ease',
            }}
          >
            Candidate
          </button>
          <button
            type="button"
            onClick={() => setRole('HR')}
            style={{
              padding: '0.75rem',
              borderRadius: '8px',
              border: `1px solid ${role === 'HR' ? 'hsl(244, 75%, 60%)' : 'rgba(255, 255, 255, 0.08)'}`,
              background: role === 'HR' ? 'rgba(99, 102, 241, 0.12)' : 'rgba(255, 255, 255, 0.02)',
              color: role === 'HR' ? '#f8fafc' : '#94a3b8',
              cursor: 'pointer',
              fontWeight: 600,
              transition: 'all 0.2s ease',
            }}
          >
            Employer (HR)
          </button>
        </div>
      </div>
      <Button type="submit" isLoading={loading} fullWidth>
        Sign Up
      </Button>
    </form>
  );
};
export default RegisterForm;
