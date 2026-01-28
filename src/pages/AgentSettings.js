import React, { useState } from 'react';
import { Target, MapPin, Users, Bell, Save, X } from 'lucide-react';

const AgentSettings = () => {
  const [activeTab, setActiveTab] = useState('commission');
  const [successMessage, setSuccessMessage] = useState('');
  const [settings, setSettings] = useState({
    commissionPercentage: 2.5,
    targetPlots: 10,
    trackingEnabled: true,
    bulkSms: true,
    clientDatabase: true,
    projectVisibility: 'assigned',
    performanceMetrics: true,
    notificationPreference: 'all'
  });

  const handleSettingChange = (key, value) => {
    setSettings({
      ...settings,
      [key]: value
    });
  };

  const handleSave = async () => {
    try {
      const response = await fetch('https://property-backend-new.onrender.com/api/agent-settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(settings)
      });

      if (response.ok) {
        setSuccessMessage('Settings saved successfully!');
        setTimeout(() => setSuccessMessage(''), 3000);
      }
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Agent Settings</h1>
        <p className="text-gray-600 mt-2">Manage your profile, commission, and work preferences</p>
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

      <div className="bg-white rounded-lg shadow">
        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'commission', label: 'Commission & Targets', icon: Target },
              { id: 'clients', label: 'Client Management', icon: Users },
              { id: 'tools', label: 'Work Tools', icon: MapPin },
              { id: 'notifications', label: 'Notifications', icon: Bell }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm gap-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-5 w-5" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'commission' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Commission & Sales Targets</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Commission Percentage (%)
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      type="number"
                      value={settings.commissionPercentage}
                      onChange={(e) => handleSettingChange('commissionPercentage', Number(e.target.value))}
                      step="0.5"
                      min="0"
                      max="100"
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 max-w-xs"
                    />
                    <span className="text-gray-600">Commission on each successful transaction</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Monthly Plot Sales Target
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      type="number"
                      value={settings.targetPlots}
                      onChange={(e) => handleSettingChange('targetPlots', Number(e.target.value))}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 max-w-xs"
                    />
                    <span className="text-gray-600">Number of plots to sell monthly</span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div>
                    <p className="font-medium text-gray-900">Performance Metrics</p>
                    <p className="text-sm text-gray-600">View your sales performance dashboard</p>
                  </div>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.performanceMetrics}
                      onChange={(e) => handleSettingChange('performanceMetrics', e.target.checked)}
                      className="w-4 h-4 rounded"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'clients' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Client Management</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div>
                    <p className="font-medium text-gray-900">Client Database Access</p>
                    <p className="text-sm text-gray-600">Access and manage your client database</p>
                  </div>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.clientDatabase}
                      onChange={(e) => handleSettingChange('clientDatabase', e.target.checked)}
                      className="w-4 h-4 rounded"
                      disabled
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div>
                    <p className="font-medium text-gray-900">Bulk SMS Campaign</p>
                    <p className="text-sm text-gray-600">Send SMS to multiple clients at once</p>
                  </div>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.bulkSms}
                      onChange={(e) => handleSettingChange('bulkSms', e.target.checked)}
                      className="w-4 h-4 rounded"
                    />
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Project Visibility
                  </label>
                  <select
                    value={settings.projectVisibility}
                    onChange={(e) => handleSettingChange('projectVisibility', e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 max-w-xs"
                  >
                    <option value="assigned">Only Assigned Projects</option>
                    <option value="all">All Company Projects</option>
                    <option value="region">Projects in My Region</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'tools' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Work Tools & Features</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div>
                    <p className="font-medium text-gray-900">Location Tracking</p>
                    <p className="text-sm text-gray-600">Enable GPS tracking for site visits</p>
                  </div>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.trackingEnabled}
                      onChange={(e) => handleSettingChange('trackingEnabled', e.target.checked)}
                      className="w-4 h-4 rounded"
                    />
                  </label>
                </div>

                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-3">Available Tools</h4>
                  <ul className="space-y-2">
                    <li className="flex items-center text-sm text-gray-700">
                      <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                      Virtual Site Tours
                    </li>
                    <li className="flex items-center text-sm text-gray-700">
                      <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                      Photo & Video Documentation
                    </li>
                    <li className="flex items-center text-sm text-gray-700">
                      <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                      E-Signature Documents
                    </li>
                    <li className="flex items-center text-sm text-gray-700">
                      <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                      Automated Reminders
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Notification Preferences</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notification Level
                </label>
                <select
                  value={settings.notificationPreference}
                  onChange={(e) => handleSettingChange('notificationPreference', e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 max-w-xs"
                >
                  <option value="all">All Notifications</option>
                  <option value="important">Important Only</option>
                  <option value="email">Email Only</option>
                  <option value="none">None</option>
                </select>
              </div>

              <div className="space-y-4">
                {[
                  { label: 'New Client Leads', type: 'leads' },
                  { label: 'Commission Updates', type: 'commission' },
                  { label: 'Target Progress Alerts', type: 'targets' },
                  { label: 'Site Visit Reminders', type: 'reminders' }
                ].map((item) => (
                  <div key={item.type} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <p className="font-medium text-gray-900">{item.label}</p>
                    <input type="checkbox" defaultChecked className="w-4 h-4 rounded" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Save Button */}
          <div className="border-t pt-6 mt-8 flex justify-end gap-4">
            <button className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-medium">
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition font-medium"
            >
              <Save className="h-4 w-4" />
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentSettings;
