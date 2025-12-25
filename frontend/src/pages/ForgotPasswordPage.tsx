import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authService } from '../services/api.ts';
import { Button } from '../components/Button.tsx';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await authService.requestPasswordReset(email);
      toast.success(response.data.message);
      
      // Navigate to verify OTP page with email
      navigate('/verify-reset-otp', { state: { email } });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <img src="/logo.svg" alt="Bimika Logo" className="login-logo" />
        <h2 style={{ color: 'rgba(0, 0, 0, 0.7)', fontSize: '24px', marginBottom: '10px' }}>
          Forgot Password
        </h2>
        <p style={{ color: 'rgba(0, 0, 0, 0.6)', fontSize: '14px', marginBottom: '20px' }}>
          Enter your email address and we'll send you an OTP to reset your password
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              disabled={isLoading}
            />
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            variant="primary"
            size="md"
            style={{ width: '100%' }}
          >
            {isLoading ? 'Sending OTP...' : 'Send OTP'}
          </Button>

          <div style={{ marginTop: '20px', textAlign: 'center' }}>
            <button
              type="button"
              onClick={() => navigate('/login')}
              style={{
                background: 'none',
                border: 'none',
                color: '#2563eb',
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

export default ForgotPasswordPage;
