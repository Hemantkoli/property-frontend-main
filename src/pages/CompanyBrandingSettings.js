import React, { useState, useEffect } from 'react';
import { Upload, Save, X, Eye, RotateCcw, Copy } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const CompanyBrandingSettings = () => {
  const { companySettings, updateCompanySettings, theme, updateTheme } = useTheme();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('branding');
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [brandingData, setBrandingData] = useState({
    companyName: '',
    companyEmail: '',
    companyPhone: '',
    companyWebsite: '',
    gstNumber: '',
    panNumber: '',
    companyAddress: {
      street: '',
      city: '',
      state: '',
      pinCode: '',
      country: 'India'
    },
    bankAccount: {
      accountHolder: '',
      bankName: '',
      accountNumber: '',
      ifscCode: '',
      accountType: 'Savings'
    }
  });

  const [themeData, setThemeData] = useState({
    primaryColor: '#3B82F6',
    secondaryColor: '#10B981',
    accentColor: '#F59E0B',
    backgroundColor: '#F9FAFB',
    textColor: '#1F2937'
  });

  const [logoPreview, setLogoPreview] = useState(null);
  const [signaturePreview, setSignaturePreview] = useState(null);

  useEffect(() => {
    if (companySettings) {
      setBrandingData({
        companyName: companySettings.companyName || '',
        companyEmail: companySettings.companyEmail || '',
        companyPhone: companySettings.companyPhone || '',
        companyWebsite: companySettings.companyWebsite || '',
        gstNumber: companySettings.gstNumber || '',
        panNumber: companySettings.panNumber || '',
        companyAddress: companySettings.companyAddress || {
          street: '',
          city: '',
          state: '',
          pinCode: '',
          country: 'India'
        },
        bankAccount: companySettings.bankAccount || {
          accountHolder: '',
          bankName: '',
          accountNumber: '',
          ifscCode: '',
          accountType: 'Savings'
        }
      });

      if (companySettings.logoBase64) {
        setLogoPreview(companySettings.logoBase64);
      }
      if (companySettings.signatureBase64) {
        setSignaturePreview(companySettings.signatureBase64);
      }
    }

    if (theme) {
      setThemeData(theme);
    }
  }, [companySettings, theme]);

  const handleBrandingChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setBrandingData({
        ...brandingData,
        [parent]: {
          ...brandingData[parent],
          [child]: value
        }
      });
    } else {
      setBrandingData({
        ...brandingData,
        [name]: value
      });
    }
  };

  const handleThemeChange = (e) => {
    const { name, value } = e.target;
    setThemeData({
      ...themeData,
      [name]: value
    });
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = event.target.result;
        setLogoPreview(base64);

        // Upload to backend
        try {
          const response = await fetch('https://property-backend-new.onrender.com/api/settings/upload/logo', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({ logoBase64: base64 })
          });

          if (response.ok) {
            setSuccessMessage('Logo uploaded successfully!');
            setTimeout(() => setSuccessMessage(''), 3000);
          }
        } catch (error) {
          setErrorMessage('Failed to upload logo');
          setTimeout(() => setErrorMessage(''), 3000);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSignatureUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = event.target.result;
        setSignaturePreview(base64);

        // Upload to backend
        try {
          const response = await fetch('https://property-backend-new.onrender.com/api/settings/upload/signature', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({ signatureBase64: base64 })
          });

          if (response.ok) {
            setSuccessMessage('Signature uploaded successfully!');
            setTimeout(() => setSuccessMessage(''), 3000);
          }
        } catch (error) {
          setErrorMessage('Failed to upload signature');
          setTimeout(() => setErrorMessage(''), 3000);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveBranding = async () => {
    setLoading(true);
    try {
      const result = await updateCompanySettings(brandingData);
      if (result.success) {
        setSuccessMessage('Company branding updated successfully!');
      } else {
        setErrorMessage(result.error || 'Failed to update branding');
      }
    } catch (error) {
      setErrorMessage('Error updating branding');
    } finally {
      setLoading(false);
      setTimeout(() => setSuccessMessage(''), 3000);
      setTimeout(() => setErrorMessage(''), 3000);
    }
  };

  const handleSaveTheme = async () => {
    setLoading(true);
    try {
      await updateTheme(themeData);
      setSuccessMessage('Theme updated successfully!');
    } catch (error) {
      setErrorMessage('Failed to update theme');
    } finally {
      setLoading(false);
      setTimeout(() => setSuccessMessage(''), 3000);
      setTimeout(() => setErrorMessage(''), 3000);
    }
  };

  const resetTheme = () => {
    setThemeData({
      primaryColor: '#3B82F6',
      secondaryColor: '#10B981',
      accentColor: '#F59E0B',
      backgroundColor: '#F9FAFB',
      textColor: '#1F2937'
    });
    setSuccessMessage('Theme reset to default colors');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Company Branding & Settings</h1>
        <p className="text-gray-600 mt-2">Manage your company information, branding, and theme settings</p>
      </div>

      {successMessage && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center justify-between">
          <p className="text-green-800">{successMessage}</p>
          <button
            onClick={() => setSuccessMessage('')}
            className="text-green-800 hover:text-green-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center justify-between">
          <p className="text-red-800">{errorMessage}</p>
          <button
            onClick={() => setErrorMessage('')}
            className="text-red-800 hover:text-red-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      <div className="bg-white rounded-lg shadow">
        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('branding')}
              className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'branding'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Company Branding
            </button>
            <button
              onClick={() => setActiveTab('theme')}
              className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'theme'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Theme Settings
            </button>
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'branding' && (
            <div className="space-y-8">
              {/* Logo Upload */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Company Logo</h3>
                <div className="flex gap-8">
                  <div className="flex-1">
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition">
                      <Upload className="h-10 w-10 text-gray-400 mx-auto mb-2" />
                      <label className="block">
                        <span className="text-sm font-medium text-gray-700">
                          Click to upload logo
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="hidden"
                        />
                      </label>
                      <p className="text-xs text-gray-500 mt-2">PNG, JPG, GIF up to 5MB</p>
                    </div>
                  </div>
                  {logoPreview && (
                    <div className="w-40">
                      <p className="text-sm font-medium text-gray-700 mb-2">Preview</p>
                      <img
                        src={logoPreview}
                        alt="Logo preview"
                        className="w-full h-40 object-contain border border-gray-200 rounded-lg p-2 bg-gray-50"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Signature Upload */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Company Signature</h3>
                <div className="flex gap-8">
                  <div className="flex-1">
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition">
                      <Upload className="h-10 w-10 text-gray-400 mx-auto mb-2" />
                      <label className="block">
                        <span className="text-sm font-medium text-gray-700">
                          Click to upload signature
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleSignatureUpload}
                          className="hidden"
                        />
                      </label>
                      <p className="text-xs text-gray-500 mt-2">PNG, JPG, GIF up to 5MB</p>
                    </div>
                  </div>
                  {signaturePreview && (
                    <div className="w-40">
                      <p className="text-sm font-medium text-gray-700 mb-2">Preview</p>
                      <img
                        src={signaturePreview}
                        alt="Signature preview"
                        className="w-full h-40 object-contain border border-gray-200 rounded-lg p-2 bg-gray-50"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Company Information */}
              <div className="border-t pt-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Company Information</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Company Name
                    </label>
                    <input
                      type="text"
                      name="companyName"
                      value={brandingData.companyName}
                      onChange={handleBrandingChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter company name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      name="companyEmail"
                      value={brandingData.companyEmail}
                      onChange={handleBrandingChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="company@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone
                    </label>
                    <input
                      type="tel"
                      name="companyPhone"
                      value={brandingData.companyPhone}
                      onChange={handleBrandingChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="+91-XXXXXXXXXX"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Website
                    </label>
                    <input
                      type="url"
                      name="companyWebsite"
                      value={brandingData.companyWebsite}
                      onChange={handleBrandingChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="https://example.com"
                    />
                  </div>
                </div>
              </div>

              {/* Address */}
              <div className="border-t pt-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Company Address</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Street Address
                    </label>
                    <input
                      type="text"
                      name="companyAddress.street"
                      value={brandingData.companyAddress.street}
                      onChange={handleBrandingChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Street address"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      City
                    </label>
                    <input
                      type="text"
                      name="companyAddress.city"
                      value={brandingData.companyAddress.city}
                      onChange={handleBrandingChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="City"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      State
                    </label>
                    <input
                      type="text"
                      name="companyAddress.state"
                      value={brandingData.companyAddress.state}
                      onChange={handleBrandingChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="State"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Pin Code
                    </label>
                    <input
                      type="text"
                      name="companyAddress.pinCode"
                      value={brandingData.companyAddress.pinCode}
                      onChange={handleBrandingChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Pin code"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Country
                    </label>
                    <input
                      type="text"
                      name="companyAddress.country"
                      value={brandingData.companyAddress.country}
                      onChange={handleBrandingChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Country"
                    />
                  </div>
                </div>
              </div>

              {/* Tax & Legal Information */}
              <div className="border-t pt-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Tax & Legal Information</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      GST Number
                    </label>
                    <input
                      type="text"
                      name="gstNumber"
                      value={brandingData.gstNumber}
                      onChange={handleBrandingChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="XX AAXXX XXXX XXXXX"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      PAN Number
                    </label>
                    <input
                      type="text"
                      name="panNumber"
                      value={brandingData.panNumber}
                      onChange={handleBrandingChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="XXXXX XXXXX XXXXX"
                    />
                  </div>
                </div>
              </div>

              {/* Bank Account Details */}
              <div className="border-t pt-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Bank Account Details</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Account Holder Name
                    </label>
                    <input
                      type="text"
                      name="bankAccount.accountHolder"
                      value={brandingData.bankAccount.accountHolder}
                      onChange={handleBrandingChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Bank Name
                    </label>
                    <input
                      type="text"
                      name="bankAccount.bankName"
                      value={brandingData.bankAccount.bankName}
                      onChange={handleBrandingChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Account Number
                    </label>
                    <input
                      type="text"
                      name="bankAccount.accountNumber"
                      value={brandingData.bankAccount.accountNumber}
                      onChange={handleBrandingChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      IFSC Code
                    </label>
                    <input
                      type="text"
                      name="bankAccount.ifscCode"
                      value={brandingData.bankAccount.ifscCode}
                      onChange={handleBrandingChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>

              {/* Save Button */}
              <div className="border-t pt-8 flex justify-end gap-4">
                <button
                  onClick={handleSaveBranding}
                  disabled={loading}
                  className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
                >
                  <Save className="h-4 w-4" />
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'theme' && (
            <div className="space-y-8">
              <h3 className="text-lg font-semibold text-gray-900">Customize Theme Colors</h3>
              <div className="grid grid-cols-2 gap-8">
                {Object.entries(themeData).map(([key, value]) => (
                  <div key={key}>
                    <label className="block text-sm font-medium text-gray-700 mb-3 capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </label>
                    <div className="flex items-center gap-4">
                      <input
                        type="color"
                        name={key}
                        value={value}
                        onChange={handleThemeChange}
                        className="w-16 h-16 border border-gray-300 rounded-lg cursor-pointer"
                      />
                      <input
                        type="text"
                        value={value}
                        onChange={handleThemeChange}
                        name={key}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-mono text-sm"
                        placeholder="#000000"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Theme Preview */}
              <div className="border-t pt-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Theme Preview</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div
                    style={{ backgroundColor: themeData.backgroundColor }}
                    className="p-8 rounded-lg border"
                  >
                    <button
                      style={{ backgroundColor: themeData.primaryColor }}
                      className="text-white px-4 py-2 rounded-lg mb-4"
                    >
                      Primary Button
                    </button>
                    <p style={{ color: themeData.textColor }} className="mb-2">
                      This is text with your text color
                    </p>
                    <div style={{ color: themeData.accentColor }} className="font-semibold">
                      Accent Text
                    </div>
                  </div>
                  <div className="bg-white p-8 rounded-lg border">
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs text-gray-600 mb-2">Primary Color</p>
                        <div
                          style={{ backgroundColor: themeData.primaryColor }}
                          className="w-full h-8 rounded"
                        />
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 mb-2">Secondary Color</p>
                        <div
                          style={{ backgroundColor: themeData.secondaryColor }}
                          className="w-full h-8 rounded"
                        />
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 mb-2">Accent Color</p>
                        <div
                          style={{ backgroundColor: themeData.accentColor }}
                          className="w-full h-8 rounded"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="border-t pt-8 flex justify-end gap-4">
                <button
                  onClick={resetTheme}
                  className="flex items-center gap-2 px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset to Default
                </button>
                <button
                  onClick={handleSaveTheme}
                  disabled={loading}
                  className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
                >
                  <Save className="h-4 w-4" />
                  {loading ? 'Saving...' : 'Save Theme'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CompanyBrandingSettings;
