import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Hardcoded users for internal access (in production, use a secure backend)
  const users = [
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
    }
  ];

  useEffect(() => {
    // Check for existing session
    const storedUser = localStorage.getItem('propertyuser');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        setIsAuthenticated(true);
      } catch (error) {
        localStorage.removeItem('propertyuser');
      }
    }
    setLoading(false);
  }, []);

  // Helper function to perform background login and get JWT token (NO-AUTH mock compatible)
  const performBackgroundLogin = useCallback(async () => {
    try {
      const response = await fetch('https://property-backend-new.onrender.com/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          // Using email/password because mock no-auth endpoint expects these keys
          username: 'admin',
          password: 'admin@123'
        })
      });

      if (!response.ok) throw new Error('Login failed');
      const data = await response.json();

      // Persist token in multiple keys so any legacy lookup works
      if (data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('jwt', data.token);
        localStorage.setItem('authToken', data.token);
        // Store consolidated user object
        localStorage.setItem('propertyuser', JSON.stringify({ ...data.user, token: data.token }));
        console.log('✅ Background mock login succeeded');
        return data.token;
      }
      return null;
    } catch (error) {
      console.error('Background login error:', error);
      return null;
    }
  }, []);

  const login = (userDataOrUsername, password) => {

    performBackgroundLogin().then(token => {
        if (token) {
          localStorage.setItem('jwt', token);
          console.log('✅ Background login successful, token stored');
        }
      }).catch(err => {
        console.error('❌ Background login failed:', err);
      });

    // Handle both user object (from Login component) and username/password
    if (typeof userDataOrUsername === 'object') {
      // Direct user object passed from Login component
      const userData = userDataOrUsername;
      setUser(userData);
      setIsAuthenticated(true);
      localStorage.setItem('propertyuser', JSON.stringify(userData));
      return { success: true };
    } else {
      // Traditional username/password login
      const foundUser = users.find(u => u.username === userDataOrUsername && u.password === password);
      if (foundUser) {
        const { password: _, ...userWithoutPassword } = foundUser;
        setUser(userWithoutPassword);
        setIsAuthenticated(true);
        localStorage.setItem('propertyuser', JSON.stringify(userWithoutPassword));
        return { success: true };
      }
      return { success: false, error: 'Invalid username or password' };
    }
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('propertyuser');
  };

  const generateOTP = () => {
    // Generate 6-digit OTP
    return Math.floor(100000 + Math.random() * 900000).toString();
  };

  const sendOTP = (mobile = '8421203314') => {
    const otp = generateOTP();
    // In production, integrate with SMS service
    console.log(`OTP sent to ${mobile}: ${otp}`);
    localStorage.setItem('resetOTP', otp);
    localStorage.setItem('otpExpiry', Date.now() + 300000); // 5 minutes
    return { success: true, message: `OTP sent to ${mobile}` };
  };

  const verifyOTP = (enteredOTP) => {
    const storedOTP = localStorage.getItem('resetOTP');
    const expiry = localStorage.getItem('otpExpiry');
    
    if (!storedOTP || !expiry || Date.now() > parseInt(expiry)) {
      return { success: false, error: 'OTP expired or not found' };
    }
    
    if (enteredOTP === storedOTP) {
      localStorage.removeItem('resetOTP');
      localStorage.removeItem('otpExpiry');
      return { success: true };
    }
    
    return { success: false, error: 'Invalid OTP' };
  };

  const resetPassword = (username, newPassword) => {
    // In production, update password in secure backend
    console.log(`Password reset for ${username}: ${newPassword}`);
    return { success: true, message: 'Password reset successfully' };
  };

  const value = {
    isAuthenticated,
    user,
    loading,
    login,
    logout,
    sendOTP,
    verifyOTP,
    resetPassword
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};