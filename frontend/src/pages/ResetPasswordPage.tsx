import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authService } from '../services/api.ts';
import { Button } from '../components/Button.tsx';

export const ResetPasswordPage: React.FC = () => {
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const navigate = useNavigate();
  const location = useLocation();
  const tempToken = location.state?.tempToken;
  const email = location.state?.email;

  useEffect(() => {
    if (!tempToken || !email) {
      toast.error('Invalid session. Please start over.');
      navigate('/forgot-password');
    }
  }, [tempToken, email, navigate]);

  const validatePassword = (password: string): boolean => {
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();

    if (!validatePassword(newPassword)) {
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setIsLoading(true);

    try {
      await authService.resetPassword(tempToken, newPassword, confirmPassword);
      toast.success('Password reset successfully!');
      
      // Navigate to login page after successful reset
      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 1500);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to reset password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <img src="/logo.svg" alt="Bimika Logo" className="login-logo" />
        <h2 style={{ color: 'rgba(0, 0, 0, 0.7)', fontSize: '24px', marginBottom: '10px' }}>
          Reset Password
        </h2>
        <p style={{ color: 'rgba(0, 0, 0, 0.6)', fontSize: '14px', marginBottom: '20px' }}>
          Create a new password for <strong>{email}</strong>
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>New Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                required
                disabled={isLoading}
                minLength={8}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '14px',
                  color: '#6b7280'
                }}
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            <small style={{ color: '#6b7280', fontSize: '12px' }}>
              Must be at least 8 characters long
            </small>
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <input
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              required
              disabled={isLoading}
              minLength={8}
            />
          </div>

          {newPassword && confirmPassword && (
            <div style={{ marginBottom: '15px' }}>
              {newPassword === confirmPassword ? (
                <p style={{ color: '#10b981', fontSize: '14px', margin: 0 }}>
                  ✓ Passwords match
                </p>
              ) : (
                <p style={{ color: '#ef4444', fontSize: '14px', margin: 0 }}>
                  ✗ Passwords do not match
                </p>
              )}
            </div>
          )}

          <Button
            type="submit"
            disabled={isLoading || newPassword !== confirmPassword || newPassword.length < 8}
            variant="primary"
            size="md"
            style={{ width: '100%' }}
          >
            {isLoading ? 'Resetting Password...' : 'Reset Password'}
          </Button>

          <div style={{ marginTop: '20px', textAlign: 'center' }}>
            <button
              type="button"
              onClick={() => navigate('/login')}
              style={{
                background: 'none',
                border: 'none',
                color: '#6b7280',
                cursor: 'pointer',
                fontSize: '14px',
                textDecoration: 'underline'
              }}
            >
              Back to Login
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
