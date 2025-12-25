import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authService } from '../services/api.ts';
import { Button } from '../components/Button.tsx';

export const VerifyResetOTPPage: React.FC = () => {
  const [otp, setOtp] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isResending, setIsResending] = useState<boolean>(false);
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email;

  useEffect(() => {
    if (!email) {
      toast.error('Email not found. Please start over.');
      navigate('/forgot-password');
    }
  }, [email, navigate]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await authService.verifyOTP(email, otp);
      const { tempToken } = response.data.data;
      
      toast.success('OTP verified successfully!');
      
      // Navigate to reset password page with token
      navigate('/reset-password', { state: { tempToken, email } });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Invalid OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async (): Promise<void> => {
    setIsResending(true);
    try {
      await authService.requestPasswordReset(email);
      toast.success('OTP resent successfully!');
      setOtp('');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <img src="/logo.svg" alt="Bimika Logo" className="login-logo" />
        <h2 style={{ color: 'rgba(0, 0, 0, 0.7)', fontSize: '24px', marginBottom: '10px' }}>
          Verify OTP
        </h2>
        <p style={{ color: 'rgba(0, 0, 0, 0.6)', fontSize: '14px', marginBottom: '20px' }}>
          Enter the 6-digit OTP sent to <strong>{email}</strong>
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>OTP Code</label>
            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="Enter 6-digit OTP"
              maxLength={6}
              required
              disabled={isLoading}
              style={{
                textAlign: 'center',
                fontSize: '24px',
                letterSpacing: '8px',
                fontWeight: 'bold'
              }}
            />
          </div>

          <Button
            type="submit"
            disabled={isLoading || otp.length !== 6}
            variant="primary"
            size="md"
            style={{ width: '100%' }}
          >
            {isLoading ? 'Verifying...' : 'Verify OTP'}
          </Button>

          <div style={{ marginTop: '20px', textAlign: 'center' }}>
            <p style={{ color: 'rgba(0, 0, 0, 0.6)', fontSize: '14px', marginBottom: '10px' }}>
              Didn't receive the OTP?
            </p>
            <button
              type="button"
              onClick={handleResendOTP}
              disabled={isResending}
              style={{
                background: 'none',
                border: 'none',
                color: '#2563eb',
                cursor: isResending ? 'not-allowed' : 'pointer',
                fontSize: '14px',
                textDecoration: 'underline',
                opacity: isResending ? 0.6 : 1
              }}
            >
              {isResending ? 'Resending...' : 'Resend OTP'}
            </button>
          </div>

          <div style={{ marginTop: '15px', textAlign: 'center' }}>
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

export default VerifyResetOTPPage;
