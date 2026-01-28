import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState({
    primaryColor: '#3B82F6',
    secondaryColor: '#10B981',
    accentColor: '#F59E0B',
    backgroundColor: '#F9FAFB',
    textColor: '#1F2937',
    fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif',
    fontSize: {
      small: '12px',
      medium: '14px',
      large: '16px'
    }
  });

  const [companySettings, setCompanySettings] = useState({
    companyName: 'Your Company Name',
    companyAddress: {},
    companyPhone: '',
    companyEmail: '',
    logoBase64: null,
    signatureBase64: null
  });

  const [loading, setLoading] = useState(true);

  // Fetch company settings and theme from backend on mount
  useEffect(() => {
    fetchCompanySettings();
  }, []);

  const fetchCompanySettings = async () => {
    try {
      const response = await fetch('https://property-backend-new.onrender.com/api/settings', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setCompanySettings(data);
        if (data.theme) {
          setTheme(data.theme);
        }
      }
    } catch (error) {
      console.error('Error fetching company settings:', error);
      // Use default theme if fetch fails
    } finally {
      setLoading(false);
    }
  };

  const updateTheme = async (newTheme) => {
    try {
      const response = await fetch('https://property-backend-new.onrender.com/api/settings/theme', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ theme: newTheme })
      });

      if (response.ok) {
        const data = await response.json();
        setTheme(data.data);
        applyTheme(data.data);
      }
    } catch (error) {
      console.error('Error updating theme:', error);
    }
  };

  const updateCompanySettings = async (newSettings) => {
    try {
      const response = await fetch('https://property-backend-new.onrender.com/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(newSettings)
      });

      if (response.ok) {
        const data = await response.json();
        setCompanySettings(data.data);
        return { success: true, data: data.data };
      } else {
        return { success: false, error: 'Failed to update settings' };
      }
    } catch (error) {
      console.error('Error updating company settings:', error);
      return { success: false, error: error.message };
    }
  };

  const applyTheme = (themeData) => {
    // Apply theme colors to CSS variables
    const root = document.documentElement;
    root.style.setProperty('--color-primary', themeData.primaryColor);
    root.style.setProperty('--color-secondary', themeData.secondaryColor);
    root.style.setProperty('--color-accent', themeData.accentColor);
    root.style.setProperty('--color-background', themeData.backgroundColor);
    root.style.setProperty('--color-text', themeData.textColor);
    root.style.setProperty('--font-family', themeData.fontFamily);
  };

  // Apply theme on theme change
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const value = {
    theme,
    companySettings,
    loading,
    updateTheme,
    updateCompanySettings,
    fetchCompanySettings
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};
