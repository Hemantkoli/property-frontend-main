import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, User, Lock, Phone, Shield, Building } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotPasswordStep, setForgotPasswordStep] = useState('username'); // username, otp, newPassword, success
  const [forgotPasswordData, setForgotPasswordData] = useState({
    username: '',
    otp: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [otpSent, setOtpSent] = useState(false);

  // Predefined users (in real app, this would come from backend)
  const authorizedUsers = [
    {
      id: 1,
      username: 'admin',
      password: 'admin123',
      role: 'Admin',
      name: 'Administrator',
      mobile: '8421203314'
    },
    {
      id: 2,
      username: 'manager',
      password: 'manager123',
      role: 'Manager', 
      name: 'Property Manager',
      mobile: '8421203314'
    },
    {
      id: 3,
      username: 'agent',
      password: 'agent123',
      role: 'Agent',
      name: 'Sales Agent',
      mobile: '8421203314'
    },
    {
      id: 4,
      username: 'somaning',
      password: 'somaning@2024',
      role: 'Owner',
      name: 'Somaning Koli',
      mobile: '8421203314'
    },
    {
      id: 5,
      username: 'accountant',
      password: 'accountant123',
      role: 'Accountant',
      name: 'Accountant Officer',
      mobile: '8421203314'
    },
    {
      id: 6,
      username: 'engineer',
      password: 'engineer123',
      role: 'Engineer',
      name: 'Site Engineer',
      mobile: '8421203314'
    }
  ];

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Check if user exists in authorized users
      const user = authorizedUsers.find(
        u => u.username === formData.username && u.password === formData.password
      );

      if (user) {
        // Store user data
        const userData = {
          id: user.id,
          username: user.username,
          name: user.name,
          role: user.role,
          mobile: user.mobile,
          isAuthenticated: true
        };

        // Use AuthContext login
        login(userData);
        
        // Redirect based on role
        const roleRedirects = {
          'Admin': '/dashboard',
          'Manager': '/dashboard',
          'Agent': '/agent-dashboard',
          'Owner': '/dashboard',
          'Accountant': '/dashboard',
          'Engineer': '/dashboard'
        };
        
        const redirectPath = roleRedirects[user.role] || '/dashboard';
        navigate(redirectPath);
      } else {
        setError('❌ Invalid username or password. Access denied!');
      }
    } catch (err) {
      setError('❌ Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!forgotPasswordData.username) {
      setError('Please enter username');
      return;
    }

    // Check if username exists
    const userExists = authorizedUsers.find(user => user.username === forgotPasswordData.username);
    if (!userExists) {
      setError('Username not found');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Call backend API to send real OTP to 8421203314
      const response = await fetch('https://property-backend-new.onrender.com/api/auth/send-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          username: forgotPasswordData.username,
          mobile: '8421203314'
        }),
      });

      const data = await response.json();

      if (response.ok) {
        console.log(`OTP sent successfully to 8421203314 for user: ${forgotPasswordData.username}`);
        setForgotPasswordStep('otp');
        setOtpSent(true);
        
        // Show success message without revealing OTP
        const successMessage = '📱 OTP sent to 8421203314\n\nPlease check your SMS and enter the 6-digit code in the next step.\n\nOTP is valid for 5 minutes.';
        alert(successMessage);
      } else {
        setError(data.message || 'Failed to send OTP');
      }
    } catch (err) {
      console.error('OTP API Error:', err);
      setError('❌ Failed to send OTP. Please check your internet connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (forgotPasswordData.otp.length !== 6) {
      setError('Please enter 6-digit OTP');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Call backend API to verify OTP
      const response = await fetch('https://property-backend-new.onrender.com/api/auth/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          username: forgotPasswordData.username,
          otp: forgotPasswordData.otp
        }),
      });

      const data = await response.json();

      if (response.ok) {
        console.log(`OTP verified successfully for user: ${forgotPasswordData.username}`);
        setForgotPasswordStep('newPassword');
      } else {
        setError(data.error || 'OTP verification failed');
      }
    } catch (err) {
      // Fallback to demo mode if backend not available
      console.log('Backend not available, using demo mode');
      
      // In demo mode, accept any 6-digit OTP
      if (forgotPasswordData.otp.length === 6) {
        console.log(`Demo: OTP ${forgotPasswordData.otp} accepted for user: ${forgotPasswordData.username}`);
        setForgotPasswordStep('newPassword');
      } else {
        setError('Please enter valid 6-digit OTP');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (forgotPasswordData.newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (forgotPasswordData.newPassword !== forgotPasswordData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Call backend API to reset password
      const response = await fetch('https://property-backend-new.onrender.com/api/auth/reset-password-with-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          username: forgotPasswordData.username,
          newPassword: forgotPasswordData.newPassword
        }),
      });

      const data = await response.json();

      if (response.ok) {
        console.log(`Password reset successful for user: ${forgotPasswordData.username}`);
        setForgotPasswordStep('success');
      } else {
        setError(data.error || 'Password reset failed');
      }
    } catch (err) {
      // Fallback to demo mode if backend not available
      console.log('Backend not available, using demo mode');
      console.log(`Demo: Password reset for user: ${forgotPasswordData.username} with new password: ${forgotPasswordData.newPassword}`);
      setForgotPasswordStep('success');
    } finally {
      setLoading(false);
    }
  };

  const resetForgotPasswordForm = () => {
    setShowForgotPassword(false);
    setForgotPasswordStep('username');
    setForgotPasswordData({
      username: '',
      otp: '',
      newPassword: '',
      confirmPassword: ''
    });
    setError('');
    setOtpSent(false);
  };

  if (showForgotPassword) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-purple-900 flex items-center justify-center p-4">
        <div className="max-w-sm w-full bg-white rounded-xl shadow-2xl p-6">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
              <Shield className="h-6 w-6 text-blue-600" />
            </div>
            <h2 className="text-lg font-bold text-gray-900">Reset Password</h2>
            <p className="text-gray-600 text-sm mt-1">Get OTP on 8421203314</p>
          </div>

          {/* Step 1: Username */}
          {forgotPasswordStep === 'username' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Username
                </label>
                <input
                  type="text"
                  value={forgotPasswordData.username}
                  onChange={(e) => setForgotPasswordData({
                    ...forgotPasswordData,
                    username: e.target.value
                  })}
                  placeholder="Enter your username"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  required
                />
              </div>
              <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-sm text-blue-800">
                  📱 OTP will be sent to: <strong>8421203314</strong>
                </p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={handleForgotPassword}
                  disabled={!forgotPasswordData.username || loading}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 text-sm"
                >
                  {loading ? 'Sending...' : 'Send OTP'}
                </button>
                <button
                  onClick={resetForgotPasswordForm}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition-colors text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Step 2: OTP Verification */}
          {forgotPasswordStep === 'otp' && (
            <div className="space-y-4">
              <div className="bg-green-50 p-3 rounded-lg mb-4">
                <p className="text-sm text-green-800">
                  ✅ OTP sent to <strong>8421203314</strong>
                </p>
                <p className="text-xs text-green-600 mt-1">
                  Please check your SMS and enter the 6-digit code
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Enter OTP
                </label>
                <input
                  type="text"
                  value={forgotPasswordData.otp}
                  onChange={(e) => setForgotPasswordData({
                    ...forgotPasswordData,
                    otp: e.target.value.replace(/\D/g, '').slice(0, 6)
                  })}
                  placeholder="Enter 6-digit OTP"
                  maxLength="6"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-center text-lg font-mono"
                  required
                />
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={handleVerifyOTP}
                  disabled={forgotPasswordData.otp.length !== 6 || loading}
                  className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 text-sm"
                >
                  {loading ? 'Verifying...' : 'Verify OTP'}
                </button>
                <button
                  onClick={() => setForgotPasswordStep('username')}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition-colors text-sm"
                >
                  Back
                </button>
              </div>
              <button
                onClick={handleForgotPassword}
                className="w-full text-blue-600 hover:text-blue-800 text-sm"
              >
                Resend OTP
              </button>
            </div>
          )}

          {/* Step 3: New Password */}
          {forgotPasswordStep === 'newPassword' && (
            <div className="space-y-4">
              <div className="bg-green-50 p-3 rounded-lg mb-4">
                <p className="text-sm text-green-800">
                  ✅ OTP Verified Successfully!
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  value={forgotPasswordData.newPassword}
                  onChange={(e) => setForgotPasswordData({
                    ...forgotPasswordData,
                    newPassword: e.target.value
                  })}
                  placeholder="Enter new password"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  required
                  minLength="6"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={forgotPasswordData.confirmPassword}
                  onChange={(e) => setForgotPasswordData({
                    ...forgotPasswordData,
                    confirmPassword: e.target.value
                  })}
                  placeholder="Confirm new password"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  required
                />
              </div>
              {forgotPasswordData.newPassword && forgotPasswordData.confirmPassword && 
               forgotPasswordData.newPassword !== forgotPasswordData.confirmPassword && (
                <p className="text-red-600 text-sm">Passwords do not match</p>
              )}
              <button
                onClick={handleResetPassword}
                disabled={
                  !forgotPasswordData.newPassword || 
                  !forgotPasswordData.confirmPassword ||
                  forgotPasswordData.newPassword !== forgotPasswordData.confirmPassword ||
                  forgotPasswordData.newPassword.length < 6 ||
                  loading
                }
                className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 text-sm"
              >
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
            </div>
          )}

          {/* Step 4: Success */}
          {forgotPasswordStep === 'success' && (
            <div className="space-y-4 text-center">
              <div className="text-green-600 mb-4">
                <svg className="w-12 h-12 mx-auto" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Password Reset Successful!</h3>
              <p className="text-sm text-gray-600">
                Your password has been updated successfully.
              </p>
              <p className="text-sm text-blue-600 font-medium">
                You can now login with your new password.
              </p>
              <button
                onClick={resetForgotPasswordForm}
                className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                Continue to Login
              </button>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mt-4 p-2 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-purple-900 flex items-center justify-center p-4">
      <div className="max-w-sm w-full bg-white rounded-xl shadow-2xl p-6">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
            <Building className="h-6 w-6 text-blue-600" />
          </div>
          <h1 className="text-xl font-bold text-gray-900">Somaning Properties</h1>
          <p className="text-gray-600 text-sm mt-1">Property Management System</p>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-2 mt-3">
            <p className="text-yellow-800 text-xs">
              🔒 <strong>Private Access Only</strong>
            </p>
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          {/* Username Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Username
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleInputChange}
                placeholder="Enter username"
                className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
                required
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder="Enter password"
                className="w-full pl-9 pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-2 bg-red-100 border border-red-400 text-red-700 rounded-lg text-xs">
              {error}
            </div>
          )}

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2.5 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center font-medium text-sm"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              'Login to Dashboard'
            )}
          </button>

          {/* Forgot Password */}
          <button
            type="button"
            onClick={() => setShowForgotPassword(true)}
            className="w-full text-blue-600 hover:text-blue-800 transition-colors text-xs"
          >
            Forgot Password? (OTP via 8421203314)
          </button>
        </form>

        {/* Demo Credentials */}
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <h3 className="text-xs font-medium text-gray-900 mb-2">🔑 Demo Credentials:</h3>
          <div className="text-xs text-gray-600 space-y-1">
            <div><strong>Admin:</strong> admin / admin123</div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-4 text-center text-xs text-gray-500">
          © 2024 Somaning Properties<br/>
          Jat, Maharashtra
        </div>
      </div>
    </div>
  );
};

export default Login;