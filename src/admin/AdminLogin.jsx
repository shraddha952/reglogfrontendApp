
import React, { useState } from 'react';
import './AdminLogin.css';

function AdminLogin({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Forgot password states
  const [forgotMode, setForgotMode] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [success, setSuccess] = useState('');

  // Existing Admin Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await fetch(
        'https://reglogbackendapp.onrender.com/api/auth/admin-login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email, password })
        }
      );

      const responseText = await response.text();

      if (!response.ok) {
        throw new Error(responseText || 'Admin login failed');
      }

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        data = { token: responseText.trim() };
      }

      const token = data.token || data.accessToken || '';

      if (!token) {
        throw new Error('JWT token not received from backend');
      }

      const payload = JSON.parse(
        atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))
      );

      console.log('Admin JWT payload:', payload);

      const role = data.role || data.authority || payload.role || payload.authorities;

      if (
        role &&
        !(Array.isArray(role)
          ? role.includes('ADMIN') || role.includes('ROLE_ADMIN')
          : ['ADMIN', 'ROLE_ADMIN'].includes(role))
      ) {
        throw new Error('This account does not have ADMIN access');
      }

      localStorage.setItem('adminToken', token);

      if (onLoginSuccess) {
        onLoginSuccess();
      }

    } catch (err) {
      console.error('Admin login error:', err);
      setError(err.message || 'Unable to connect to server');
    } finally {
      setLoading(false);
    }
  };

  // Send OTP to admin email
  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await fetch(
        'https://reglogbackendapp.onrender.com/api/auth/forgot-password',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email })
        }
      );

      const message = await response.text();

      if (!response.ok) {
        throw new Error(message || 'Unable to send OTP');
      }

      setOtpSent(true);
      setSuccess(message || 'OTP sent successfully. Please check your email.');

    } catch (err) {
      setError(err.message || 'Unable to send OTP');
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP and reset password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!otp.trim()) {
      setError('Please enter the OTP received in your email.');
      return;
    }

    if (!newPassword || !confirmPassword) {
      setError('Please enter and confirm your new password.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirm password do not match.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        'https://reglogbackendapp.onrender.com/api/auth/reset-password',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email,
            otp,
            newPassword
          })
        }
      );

      const message = await response.text();

      if (!response.ok) {
        throw new Error(message || 'Password reset failed');
      }

      setSuccess(message || 'Password reset successfully! Please login.');

      setPassword('');
      setOtp('');
      setNewPassword('');
      setConfirmPassword('');
      setOtpSent(false);
      setForgotMode(false);

    } catch (err) {
      setError(err.message || 'Unable to reset password');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    setForgotMode(false);
    setOtpSent(false);
    setOtp('');
    setNewPassword('');
    setConfirmPassword('');
    setError('');
    setSuccess('');
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">

        {!forgotMode ? (
          <>
            <h1>Admin Login</h1>
            <p>Welcome back! Sign in to manage your store.</p>

            <form onSubmit={handleLogin}>
              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter admin email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label>Password</label>
              <input
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              {error && (
                <div className="admin-login-error">{error}</div>
              )}

              {success && (
                <div className="admin-login-success">{success}</div>
              )}

              <div className="forgot-password-link">
                <button
                  type="button"
                  onClick={() => {
                    setForgotMode(true);
                    setError('');
                    setSuccess('');
                  }}
                >
                  Forgot Password?
                </button>
              </div>

              <button type="submit" disabled={loading}>
                {loading ? 'Signing in...' : 'Login as Admin'}
              </button>
            </form>
          </>
        ) : (
          <>
            <h1>Forgot Password?</h1>

            <p>
              {!otpSent
                ? 'Enter your registered admin email to receive an OTP.'
                : 'Enter the OTP and choose your new password.'}
            </p>

            {!otpSent ? (
              <form onSubmit={handleSendOtp}>
                <label>Admin Email Address</label>

                <input
                  type="email"
                  placeholder="Enter registered admin email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                {error && (
                  <div className="admin-login-error">{error}</div>
                )}

                <button type="submit" disabled={loading}>
                  {loading ? 'Sending OTP...' : 'Send OTP'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword}>
                <label>Email Address</label>

                <input
                  type="email"
                  value={email}
                  readOnly
                />

                <label>Enter OTP</label>

                <input
                  type="text"
                  placeholder="Enter OTP received in email"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                />

                <label>New Password</label>

                <input
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />

                <label>Confirm New Password</label>

                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />

                {success && (
                  <div className="admin-login-success">{success}</div>
                )}

                {error && (
                  <div className="admin-login-error">{error}</div>
                )}

                <button type="submit" disabled={loading}>
                  {loading ? 'Resetting Password...' : 'Reset Password'}
                </button>

                <button
                  type="button"
                  className="resend-otp-button"
                  disabled={loading}
                  onClick={handleSendOtp}
                >
                  Resend OTP
                </button>
              </form>
            )}

            <button
              type="button"
              className="back-to-login-button"
              onClick={handleBackToLogin}
            >
              ← Back to Admin Login
            </button>
          </>
        )}

      </div>
    </div>
  );
}

export default AdminLogin;
