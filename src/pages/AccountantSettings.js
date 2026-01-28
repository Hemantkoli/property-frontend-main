import React, { useState } from 'react';
import { FileText, DollarSign, Eye, Save, X } from 'lucide-react';

const AccountantSettings = () => {
  const [activeTab, setActiveTab] = useState('reporting');
  const [successMessage, setSuccessMessage] = useState('');
  const [settings, setSettings] = useState({
    autoInvoiceGeneration: true,
    invoicePrefix: 'INV',
    invoiceStartNumber: 1000,
    gstCalculation: true,
    gstPercentage: 18,
    paymentReminders: true,
    reminderDays: 7,
    bankReconciliation: true,
    expenseCategories: true
  });

  const handleSettingChange = (key, value) => {
    setSettings({
      ...settings,
      [key]: value
    });
  };

  const handleSave = async () => {
    try {
      const response = await fetch('https://property-backend-new.onrender.com/api/accountant-settings', {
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
        <h1 className="text-3xl font-bold text-gray-900">Accountant Settings</h1>
        <p className="text-gray-600 mt-2">Configure financial and reporting preferences</p>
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
              { id: 'reporting', label: 'Financial Reporting', icon: FileText },
              { id: 'invoicing', label: 'Invoice Settings', icon: DollarSign },
              { id: 'access', label: 'Data Access', icon: Eye }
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
          {activeTab === 'reporting' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Financial Reporting Options</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div>
                    <p className="font-medium text-gray-900">Auto Invoice Generation</p>
                    <p className="text-sm text-gray-600">Automatically generate invoices for transactions</p>
                  </div>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.autoInvoiceGeneration}
                      onChange={(e) => handleSettingChange('autoInvoiceGeneration', e.target.checked)}
                      className="w-4 h-4 rounded"
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div>
                    <p className="font-medium text-gray-900">GST Calculation</p>
                    <p className="text-sm text-gray-600">Enable automatic GST calculations</p>
                  </div>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.gstCalculation}
                      onChange={(e) => handleSettingChange('gstCalculation', e.target.checked)}
                      className="w-4 h-4 rounded"
                    />
                  </label>
                </div>

                {settings.gstCalculation && (
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Default GST Percentage
                    </label>
                    <select
                      value={settings.gstPercentage}
                      onChange={(e) => handleSettingChange('gstPercentage', Number(e.target.value))}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 w-full max-w-xs"
                    >
                      <option value="0">0%</option>
                      <option value="5">5%</option>
                      <option value="12">12%</option>
                      <option value="18">18%</option>
                      <option value="28">28%</option>
                    </select>
                  </div>
                )}

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div>
                    <p className="font-medium text-gray-900">Bank Reconciliation</p>
                    <p className="text-sm text-gray-600">Enable bank transaction matching</p>
                  </div>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.bankReconciliation}
                      onChange={(e) => handleSettingChange('bankReconciliation', e.target.checked)}
                      className="w-4 h-4 rounded"
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div>
                    <p className="font-medium text-gray-900">Expense Categories</p>
                    <p className="text-sm text-gray-600">Use predefined expense categories</p>
                  </div>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.expenseCategories}
                      onChange={(e) => handleSettingChange('expenseCategories', e.target.checked)}
                      className="w-4 h-4 rounded"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'invoicing' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Invoice Configuration</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Invoice Number Prefix
                  </label>
                  <input
                    type="text"
                    value={settings.invoicePrefix}
                    onChange={(e) => handleSettingChange('invoicePrefix', e.target.value)}
                    maxLength="5"
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 max-w-xs"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Starting Invoice Number
                  </label>
                  <input
                    type="number"
                    value={settings.invoiceStartNumber}
                    onChange={(e) => handleSettingChange('invoiceStartNumber', Number(e.target.value))}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 max-w-xs"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div>
                    <p className="font-medium text-gray-900">Payment Reminders</p>
                    <p className="text-sm text-gray-600">Send payment reminder notifications</p>
                  </div>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.paymentReminders}
                      onChange={(e) => handleSettingChange('paymentReminders', e.target.checked)}
                      className="w-4 h-4 rounded"
                    />
                  </label>
                </div>

                {settings.paymentReminders && (
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Days Before Due Date for Reminder
                    </label>
                    <input
                      type="number"
                      value={settings.reminderDays}
                      onChange={(e) => handleSettingChange('reminderDays', Number(e.target.value))}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 max-w-xs"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'access' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Data Access Permissions</h3>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Feature</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">View</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Edit</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Export</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      'Invoices',
                      'Payments',
                      'Expenses',
                      'Reports',
                      'Advances',
                      'GST Bills'
                    ].map((feature) => (
                      <tr key={feature} className="border-b border-gray-200 hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium text-gray-900">{feature}</td>
                        <td className="px-4 py-3">
                          <input type="checkbox" defaultChecked className="w-4 h-4 rounded" />
                        </td>
                        <td className="px-4 py-3">
                          <input type="checkbox" defaultChecked className="w-4 h-4 rounded" />
                        </td>
                        <td className="px-4 py-3">
                          <input type="checkbox" defaultChecked className="w-4 h-4 rounded" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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

export default AccountantSettings;
