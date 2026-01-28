import React, { useState, useEffect } from 'react';
import { Users, Globe, Bell, Shield, FileText, Building, Save, Check } from 'lucide-react';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('users');
  const [saveStatus, setSaveStatus] = useState(null); // null, 'saving', 'saved', 'error'

  // Company Branding State
  const [companySettings, setCompanySettings] = useState({
    companyName: 'SOMANING KOLI – Samarth Developers Pro Pvt. Ltd.',
    gstin: '27AABCS1429B1Z5',
    address: '123 Business District, Mumbai, Maharashtra - 400001',
    phone: '8421203314',
    email: 'info@samanthdevelopers.com',
    logo: null,
    signature: null
  });

  // Notification Settings State
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    smsReminders: true,
    whatsappIntegration: false
  });

  // Invoice Settings State
  const [invoiceSettings, setInvoiceSettings] = useState({
    invoiceTitle: 'SOMANING KOLI – Samarth Developers Pro Pvt. Ltd.',
    gstin: '27AABCS1429B1Z5',
    showGstin: true,
    showLogo: true,
    showAddress: true,
    showContact: true,
    footerTerms: `1. Payment is due within 30 days of invoice date.
2. Late payments may incur additional charges.
3. All disputes subject to Mumbai jurisdiction.
4. Goods once sold will not be taken back.`
  });

  // Language Settings State
  const [languageSettings, setLanguageSettings] = useState({
    defaultLanguage: 'en',
    bilingualSupport: true
  });

  // Load settings from localStorage on component mount
  useEffect(() => {
    const loadSettings = () => {
      try {
        const savedCompany = localStorage.getItem('companySettings');
        const savedInvoice = localStorage.getItem('invoiceSettings');
        const savedLanguage = localStorage.getItem('languageSettings');
        const savedNotifications = localStorage.getItem('notificationSettings');

        if (savedCompany) setCompanySettings(JSON.parse(savedCompany));
        if (savedInvoice) setInvoiceSettings(JSON.parse(savedInvoice));
        if (savedLanguage) setLanguageSettings(JSON.parse(savedLanguage));
        if (savedNotifications) setNotificationSettings(JSON.parse(savedNotifications));
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    };

    loadSettings();
  }, []);

  // Save settings function
  const saveSettings = async () => {
    setSaveStatus('saving');
    
    try {
      // Save to localStorage
      localStorage.setItem('companySettings', JSON.stringify(companySettings));
      localStorage.setItem('invoiceSettings', JSON.stringify(invoiceSettings));
      localStorage.setItem('languageSettings', JSON.stringify(languageSettings));
      localStorage.setItem('notificationSettings', JSON.stringify(notificationSettings));
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(null), 3000);
    }
  };

  // Handle file uploads
  const handleFileUpload = (type, file) => {
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (type === 'logo') {
          setCompanySettings(prev => ({ ...prev, logo: e.target.result }));
        } else if (type === 'signature') {
          setCompanySettings(prev => ({ ...prev, signature: e.target.result }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const tabs = [
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'branding', label: 'Company Branding', icon: Building },
    { id: 'invoice', label: 'Invoice Header', icon: FileText },
    { id: 'language', label: 'Language Settings', icon: Globe },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield }
  ];

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
            <p className="text-gray-600">Manage application settings and user preferences</p>
          </div>
          <div className="flex items-center space-x-4">
            {saveStatus === 'saving' && (
              <div className="flex items-center text-blue-600">
                <Save className="h-4 w-4 mr-2 animate-spin" />
                <span className="text-sm">Saving...</span>
              </div>
            )}
            {saveStatus === 'saved' && (
              <div className="flex items-center text-green-600">
                <Check className="h-4 w-4 mr-2" />
                <span className="text-sm">Settings saved successfully!</span>
              </div>
            )}
            {saveStatus === 'error' && (
              <div className="flex items-center text-red-600">
                <span className="text-sm">Error saving settings</span>
              </div>
            )}
            <button
              onClick={saveSettings}
              disabled={saveStatus === 'saving'}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              <Save className="h-4 w-4 mr-2" />
              Save All Settings
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-5 w-5 mr-2" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'users' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">User Management</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">Somaning Pirappa Koli</p>
                    <p className="text-sm text-gray-600">Admin • admin@propertysuite.com</p>
                  </div>
                  <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Active</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">Accountant User</p>
                    <p className="text-sm text-gray-600">Accountant • accountant@propertysuite.com</p>
                  </div>
                  <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Active</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'branding' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold">Company Branding</h3>
                <p className="text-gray-600 text-sm">Manage company identity and branding elements</p>
              </div>

              {/* Company Logo Upload */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-3">Company Logo Upload</h4>
                <p className="text-sm text-gray-600 mb-3">
                  Upload your company logo that will appear on all pages, invoices, and PDFs
                </p>
                <div className="flex items-center space-x-4">
                  <div className="w-20 h-20 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center overflow-hidden">
                    {companySettings.logo ? (
                      <img src={companySettings.logo} alt="Company Logo" className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-gray-400 text-sm">Logo</span>
                    )}
                  </div>
                  <div>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={(e) => handleFileUpload('logo', e.target.files[0])}
                      className="mb-2" 
                    />
                    <p className="text-xs text-gray-500">Recommended: PNG, JPG (max 2MB)</p>
                  </div>
                </div>
              </div>

              {/* Company Address & Contact Details */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-3">Company Address & Contact Details</h4>
                <p className="text-sm text-gray-600 mb-3">
                  These details will auto-print on invoices and receipts
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Company Name
                    </label>
                    <input
                      type="text"
                      value={companySettings.companyName}
                      onChange={(e) => setCompanySettings(prev => ({ ...prev, companyName: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      GSTIN Number
                    </label>
                    <input
                      type="text"
                      value={companySettings.gstin}
                      onChange={(e) => setCompanySettings(prev => ({ ...prev, gstin: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Full Address
                    </label>
                    <textarea
                      rows="3"
                      value={companySettings.address}
                      onChange={(e) => setCompanySettings(prev => ({ ...prev, address: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={companySettings.phone}
                      onChange={(e) => setCompanySettings(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={companySettings.email}
                      onChange={(e) => setCompanySettings(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                </div>
              </div>

              {/* Authorized Digital Signature */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-3">Authorized Digital Signature</h4>
                <p className="text-sm text-gray-600 mb-3">
                  Upload authorized person's signature for receipts, invoices, agreements, and memos
                </p>
                <div className="flex items-center space-x-4">
                  <div className="w-32 h-16 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center overflow-hidden">
                    {companySettings.signature ? (
                      <img src={companySettings.signature} alt="Signature" className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-gray-400 text-sm">Signature</span>
                    )}
                  </div>
                  <div>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={(e) => handleFileUpload('signature', e.target.files[0])}
                      className="mb-2" 
                    />
                    <p className="text-xs text-gray-500">Recommended: PNG with transparent background</p>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">💼 Professional Branding Benefit</h4>
                <p className="text-sm text-blue-800">
                  Every document generated by the system will be professionally branded with your company identity.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'invoice' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold">Invoice Header Settings</h3>
                <p className="text-gray-600 text-sm">Manage invoice and receipt formatting</p>
              </div>

              {/* Invoice Title */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-3">Invoice Title</h4>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Invoice Header Title
                  </label>
                  <input
                    type="text"
                    value={invoiceSettings.invoiceTitle}
                    onChange={(e) => setInvoiceSettings(prev => ({ ...prev, invoiceTitle: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                  <p className="text-xs text-gray-500 mt-1">This will appear at the top of all invoices</p>
                </div>
              </div>

              {/* GSTIN Display */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-3">GSTIN Configuration</h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      GSTIN Number
                    </label>
                    <input
                      type="text"
                      value={invoiceSettings.gstin}
                      onChange={(e) => setInvoiceSettings(prev => ({ ...prev, gstin: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div className="flex items-center">
                    <input 
                      type="checkbox" 
                      id="show-gstin" 
                      checked={invoiceSettings.showGstin}
                      onChange={(e) => setInvoiceSettings(prev => ({ ...prev, showGstin: e.target.checked }))}
                      className="mr-2" 
                    />
                    <label htmlFor="show-gstin" className="text-sm text-gray-700">
                      Auto-show GSTIN on all invoices
                    </label>
                  </div>
                </div>
              </div>

              {/* Header Layout */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-3">Header Layout</h4>
                <p className="text-sm text-gray-600 mb-3">
                  Configure what appears in the invoice header
                </p>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <input 
                      type="checkbox" 
                      id="show-logo" 
                      checked={invoiceSettings.showLogo}
                      onChange={(e) => setInvoiceSettings(prev => ({ ...prev, showLogo: e.target.checked }))}
                      className="mr-2" 
                    />
                    <label htmlFor="show-logo" className="text-sm text-gray-700">
                      Show company logo in header
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input 
                      type="checkbox" 
                      id="show-address" 
                      checked={invoiceSettings.showAddress}
                      onChange={(e) => setInvoiceSettings(prev => ({ ...prev, showAddress: e.target.checked }))}
                      className="mr-2" 
                    />
                    <label htmlFor="show-address" className="text-sm text-gray-700">
                      Show company address in header
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input 
                      type="checkbox" 
                      id="show-contact" 
                      checked={invoiceSettings.showContact}
                      onChange={(e) => setInvoiceSettings(prev => ({ ...prev, showContact: e.target.checked }))}
                      className="mr-2" 
                    />
                    <label htmlFor="show-contact" className="text-sm text-gray-700">
                      Show contact details in header
                    </label>
                  </div>
                </div>
              </div>

              {/* Invoice Footer */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-3">Invoice Footer</h4>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Terms & Conditions
                  </label>
                  <textarea
                    rows="4"
                    value={invoiceSettings.footerTerms}
                    onChange={(e) => setInvoiceSettings(prev => ({ ...prev, footerTerms: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                  <p className="text-xs text-gray-500 mt-1">These terms will appear at the bottom of all invoices</p>
                </div>
              </div>

              <div className="bg-purple-50 p-4 rounded-lg">
                <h4 className="font-medium text-purple-900 mb-2">📄 Professional Format Benefit</h4>
                <p className="text-sm text-purple-800">
                  Every invoice will be generated in legal and professional format with proper branding.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'language' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Language Settings</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Default Language for Reports
                  </label>
                  <select 
                    value={languageSettings.defaultLanguage}
                    onChange={(e) => setLanguageSettings(prev => ({ ...prev, defaultLanguage: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="en">English</option>
                    <option value="mr">Marathi</option>
                    <option value="both">Both (Bilingual)</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <input 
                    type="checkbox" 
                    id="bilingual" 
                    checked={languageSettings.bilingualSupport}
                    onChange={(e) => setLanguageSettings(prev => ({ ...prev, bilingualSupport: e.target.checked }))}
                    className="mr-2" 
                  />
                  <label htmlFor="bilingual" className="text-sm text-gray-700">
                    Enable bilingual support for all documents
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Notification Settings</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Email Notifications</p>
                    <p className="text-sm text-gray-600">Receive updates via email</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={notificationSettings.emailNotifications}
                    onChange={(e) => setNotificationSettings(prev => ({ ...prev, emailNotifications: e.target.checked }))}
                    className="toggle" 
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">SMS Reminders</p>
                    <p className="text-sm text-gray-600">Send SMS for payment reminders</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={notificationSettings.smsReminders}
                    onChange={(e) => setNotificationSettings(prev => ({ ...prev, smsReminders: e.target.checked }))}
                    className="toggle" 
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">WhatsApp Integration</p>
                    <p className="text-sm text-gray-600">Send messages via WhatsApp</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={notificationSettings.whatsappIntegration}
                    onChange={(e) => setNotificationSettings(prev => ({ ...prev, whatsappIntegration: e.target.checked }))}
                    className="toggle" 
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Security Settings</h3>
              
              {/* OTP Mobile Number Section */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-3">OTP Mobile Number</h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Registered Mobile Number
                    </label>
                    <input
                      type="tel"
                      value="8421203314"
                      readOnly
                      className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600"
                    />
                    <p className="text-xs text-gray-500 mt-1">This number is used for OTP verification and password recovery</p>
                  </div>
                  <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                    Change Mobile Number
                  </button>
                </div>
              </div>

              {/* Change Mobile Number Modal/Form */}
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h4 className="font-medium mb-3 text-blue-900">Change Mobile Number</h4>
                <p className="text-sm text-blue-800 mb-4">Enter your new mobile number for OTP verification</p>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      New Mobile Number
                    </label>
                    <input
                      type="tel"
                      placeholder="Enter new mobile number"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">10-digit mobile number without country code</p>
                  </div>

                  <div className="flex gap-2">
                    <button className="flex-1 px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 font-medium">
                      Cancel
                    </button>
                    <button className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                      Update Mobile Number
                    </button>
                  </div>
                </div>
              </div>

              {/* Two-Factor Authentication Section */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-3">Two-Factor Authentication</h4>
                <div className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">Enable 2FA</p>
                    <p className="text-sm text-gray-600">Add extra security to your account</p>
                  </div>
                  <input type="checkbox" id="2fa" className="w-4 h-4 rounded" defaultChecked />
                </div>
              </div>

              {/* Change Password Section */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-3">Change Password</h4>
                <p className="text-sm text-gray-600 mb-4">
                  Verify your identity using your registered mobile number to change your password
                </p>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Mobile Number Verification
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="tel"
                        value="8421203314"
                        readOnly
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600"
                      />
                      <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                        Send OTP
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      OTP Code
                    </label>
                    <input
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      maxLength="6"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">Check your SMS for the OTP code</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      New Password
                    </label>
                    <input
                      type="password"
                      placeholder="Enter new password"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">Password must be at least 8 characters long</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      placeholder="Confirm new password"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <button className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium">
                    Update Password
                  </button>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>🔒 Security Tip:</strong> Always use a strong password with a mix of uppercase, lowercase, numbers, and special characters.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;