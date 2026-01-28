import React, { useState } from 'react';
import { Hammer, Settings as SettingsIcon, Clock, AlertCircle, Save, X } from 'lucide-react';

const EngineerSettings = () => {
  const [activeTab, setActiveTab] = useState('construction');
  const [successMessage, setSuccessMessage] = useState('');
  const [settings, setSettings] = useState({
    constructionPhases: true,
    safetyReports: true,
    qualityChecks: true,
    dailyProgress: true,
    equipmentTracking: true,
    materialInventory: true,
    siteLogs: true,
    timeSheets: true,
    alertThreshold: 'medium',
    notificationFrequency: 'daily'
  });

  const handleSettingChange = (key, value) => {
    setSettings({
      ...settings,
      [key]: value
    });
  };

  const handleSave = async () => {
    try {
      const response = await fetch('https://property-backend-new.onrender.com/api/engineer-settings', {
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
        <h1 className="text-3xl font-bold text-gray-900">Engineer Settings</h1>
        <p className="text-gray-600 mt-2">Manage construction site monitoring and reporting preferences</p>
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
              { id: 'construction', label: 'Construction Phases', icon: Hammer },
              { id: 'safety', label: 'Safety & Quality', icon: AlertCircle },
              { id: 'tracking', label: 'Tracking & Inventory', icon: SettingsIcon },
              { id: 'scheduling', label: 'Scheduling', icon: Clock }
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
          {activeTab === 'construction' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Construction Management</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div>
                    <p className="font-medium text-gray-900">Construction Phases</p>
                    <p className="text-sm text-gray-600">Track different construction phases</p>
                  </div>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.constructionPhases}
                      onChange={(e) => handleSettingChange('constructionPhases', e.target.checked)}
                      className="w-4 h-4 rounded"
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div>
                    <p className="font-medium text-gray-900">Daily Progress Reporting</p>
                    <p className="text-sm text-gray-600">Submit daily construction updates</p>
                  </div>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.dailyProgress}
                      onChange={(e) => handleSettingChange('dailyProgress', e.target.checked)}
                      className="w-4 h-4 rounded"
                      disabled
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div>
                    <p className="font-medium text-gray-900">Site Logs</p>
                    <p className="text-sm text-gray-600">Maintain detailed site activity logs</p>
                  </div>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.siteLogs}
                      onChange={(e) => handleSettingChange('siteLogs', e.target.checked)}
                      className="w-4 h-4 rounded"
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div>
                    <p className="font-medium text-gray-900">Time Sheets</p>
                    <p className="text-sm text-gray-600">Track worker hours and labor costs</p>
                  </div>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.timeSheets}
                      onChange={(e) => handleSettingChange('timeSheets', e.target.checked)}
                      className="w-4 h-4 rounded"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'safety' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Safety & Quality Management</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div>
                    <p className="font-medium text-gray-900">Safety Reports</p>
                    <p className="text-sm text-gray-600">Submit site safety inspection reports</p>
                  </div>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.safetyReports}
                      onChange={(e) => handleSettingChange('safetyReports', e.target.checked)}
                      className="w-4 h-4 rounded"
                      disabled
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div>
                    <p className="font-medium text-gray-900">Quality Checks</p>
                    <p className="text-sm text-gray-600">Document quality assurance checks</p>
                  </div>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.qualityChecks}
                      onChange={(e) => handleSettingChange('qualityChecks', e.target.checked)}
                      className="w-4 h-4 rounded"
                    />
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Alert Sensitivity Level
                  </label>
                  <select
                    value={settings.alertThreshold}
                    onChange={(e) => handleSettingChange('alertThreshold', e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 max-w-xs"
                  >
                    <option value="low">Low (All Issues)</option>
                    <option value="medium">Medium (Important Only)</option>
                    <option value="high">High (Critical Only)</option>
                  </select>
                </div>

                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-3">Safety Features</h4>
                  <ul className="space-y-2">
                    <li className="flex items-center text-sm text-gray-700">
                      <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                      Incident Tracking
                    </li>
                    <li className="flex items-center text-sm text-gray-700">
                      <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                      PPE Compliance Checklist
                    </li>
                    <li className="flex items-center text-sm text-gray-700">
                      <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                      Safety Training Records
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'tracking' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Tracking & Inventory</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div>
                    <p className="font-medium text-gray-900">Equipment Tracking</p>
                    <p className="text-sm text-gray-600">Track construction equipment and tools</p>
                  </div>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.equipmentTracking}
                      onChange={(e) => handleSettingChange('equipmentTracking', e.target.checked)}
                      className="w-4 h-4 rounded"
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div>
                    <p className="font-medium text-gray-900">Material Inventory</p>
                    <p className="text-sm text-gray-600">Manage construction materials and stock</p>
                  </div>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.materialInventory}
                      onChange={(e) => handleSettingChange('materialInventory', e.target.checked)}
                      className="w-4 h-4 rounded"
                    />
                  </label>
                </div>

                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-3">Inventory Features</h4>
                  <ul className="space-y-2">
                    <li className="flex items-center text-sm text-gray-700">
                      <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                      Stock Level Alerts
                    </li>
                    <li className="flex items-center text-sm text-gray-700">
                      <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                      Equipment Maintenance Schedule
                    </li>
                    <li className="flex items-center text-sm text-gray-700">
                      <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                      Vendor Management
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'scheduling' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Schedule & Notifications</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notification Frequency
                  </label>
                  <select
                    value={settings.notificationFrequency}
                    onChange={(e) => handleSettingChange('notificationFrequency', e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 max-w-xs"
                  >
                    <option value="immediate">Immediate</option>
                    <option value="hourly">Hourly Digest</option>
                    <option value="daily">Daily Digest</option>
                    <option value="weekly">Weekly Summary</option>
                  </select>
                </div>

                <div className="space-y-4">
                  {[
                    { label: 'Site Activity Updates', checked: true },
                    { label: 'Safety Alerts', checked: true },
                    { label: 'Equipment & Material Alerts', checked: true },
                    { label: 'Schedule Changes', checked: true },
                    { label: 'Deadline Reminders', checked: true },
                    { label: 'Phase Completion Alerts', checked: false }
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <p className="font-medium text-gray-900">{item.label}</p>
                      <input type="checkbox" defaultChecked={item.checked} className="w-4 h-4 rounded" />
                    </div>
                  ))}
                </div>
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

export default EngineerSettings;
