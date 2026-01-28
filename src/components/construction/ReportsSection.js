import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Download, 
  Calendar, 
  Filter,
  TrendingUp,
  BarChart3,
  PieChart,
  Building2,
  Search,
  Plus,
  Edit,
  Trash2,
  X,
  Eye
} from 'lucide-react';

const ReportsSection = () => {
  const [activeReportType, setActiveReportType] = useState('site-wise');
  const [activeTab, setActiveTab] = useState('reports');
  const [dateRange, setDateRange] = useState({ startDate: '', endDate: '' });
  const [selectedSites, setSelectedSites] = useState([]);
  const [reportData, setReportData] = useState([]);
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddSiteModal, setShowAddSiteModal] = useState(false);
  const [showEditSiteModal, setShowEditSiteModal] = useState(false);
  const [showViewSiteModal, setShowViewSiteModal] = useState(false);
  const [editingSite, setEditingSite] = useState(null);
  const [viewingSite, setViewingSite] = useState(null);
  const [allExpenses, setAllExpenses] = useState([]);
  const [showDetailedExpenses, setShowDetailedExpenses] = useState(false);
  const [selectedExpenseCategory, setSelectedExpenseCategory] = useState(null);
  const [selectedDetailSite, setSelectedDetailSite] = useState('all');
  const [formData, setFormData] = useState({
    siteName: '',
    location: '',
    siteType: 'Residential',
    status: 'Active',
    startDate: new Date().toISOString().split('T')[0],
    estimatedEndDate: '',
    estimatedBudget: '',
    description: '',
    projectManager: ''
  });

  const reportTypes = [
    {
      id: 'site-wise',
      label: 'Site-wise Expense Report',
      icon: <Building2 size={18} />,
      description: 'Detailed expense breakdown by site'
    },
    {
      id: 'comparative',
      label: 'Comparative Report',
      icon: <BarChart3 size={18} />,
      description: 'Compare expenses across multiple sites'
    },
    {
      id: 'profit-loss',
      label: 'Profit & Loss Report',
      icon: <TrendingUp size={18} />,
      description: 'Income vs expenses analysis'
    },
    {
      id: 'category-wise',
      label: 'Category-wise Report',
      icon: <PieChart size={18} />,
      description: 'Expense breakdown by category'
    }
  ];

  useEffect(() => {
    fetchSites();
  }, []);

  useEffect(() => {
    fetchSites();
  }, []);

  useEffect(() => {
    if (activeTab === 'reports') {
      generateReport();
    }
  }, [activeReportType, dateRange, selectedSites, activeTab]);

  const fetchSites = async () => {
    try {
      const response = await fetch('https://property-backend-new.onrender.com/api/construction/sites', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setSites(data.sites || []);
      }
    } catch (error) {
      console.error('Error fetching sites:', error);
    }
  };

  const generateReport = async () => {
    setLoading(true);
    try {
      const expenseParams = new URLSearchParams();
      if (dateRange.startDate) expenseParams.append('startDate', dateRange.startDate);
      if (dateRange.endDate) expenseParams.append('endDate', dateRange.endDate);
      
      const expenseResponse = await fetch(`https://property-backend-new.onrender.com/api/construction/expenses?${expenseParams}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const expenseData = await expenseResponse.json();
      
      if (expenseData.success) {
        setAllExpenses(expenseData.expenses || []);
        const groupedBySite = {};
        expenseData.expenses?.forEach(expense => {
          const siteName = expense.site || 'Unassigned';
          if (!groupedBySite[siteName]) {
            groupedBySite[siteName] = {
              site: siteName,
              totalExpenses: 0,
              categories: {},
              lastUpdated: new Date().toLocaleDateString('en-IN')
            };
          }
          
          const amount = expense.totalAmount || expense.amount || 0;
          groupedBySite[siteName].totalExpenses += amount;
          groupedBySite[siteName].categories[expense.category] = 
            (groupedBySite[siteName].categories[expense.category] || 0) + amount;
        });
        
        setReportData(Object.values(groupedBySite));
      }
    } catch (error) {
      console.error('Error generating report:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewExpenseDetails = (category) => {
    setSelectedExpenseCategory(category);
    setSelectedDetailSite('all');
    setShowDetailedExpenses(true);
  };

  const getFilteredExpenses = () => {
    if (!selectedExpenseCategory) return [];
    let filtered = allExpenses.filter(exp => exp.category === selectedExpenseCategory);
    if (selectedDetailSite !== 'all') {
      filtered = filtered.filter(exp => exp.site === selectedDetailSite);
    }
    return filtered;
  };

  const handleDeleteExpense = async (expenseId) => {
    if (!window.confirm('Are you sure you want to delete this expense?')) return;
    
    try {
      const response = await fetch(`https://property-backend-new.onrender.com/api/construction/expenses/${expenseId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Remove from local state
        setAllExpenses(allExpenses.filter(exp => exp._id !== expenseId));
        // Refresh report data
        generateReport();
      } else {
        alert('Error: ' + (data.error || 'Failed to delete expense'));
      }
    } catch (error) {
      console.error('Error deleting expense:', error);
      alert('Failed to delete expense');
    }
  };

  const handleAddSite = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('https://property-backend-new.onrender.com/api/construction/sites', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      });
      
      const data = await response.json();
      
      if (data.success) {
        setShowAddSiteModal(false);
        setFormData({
          siteName: '',
          location: '',
          siteType: 'Residential',
          status: 'Active',
          startDate: new Date().toISOString().split('T')[0],
          estimatedEndDate: '',
          estimatedBudget: '',
          description: '',
          projectManager: ''
        });
        fetchSites();
      } else {
        alert('Error: ' + (data.error || 'Failed to add site'));
      }
    } catch (error) {
      console.error('Error adding site:', error);
      alert('Failed to add site');
    }
  };

  const handleDeleteSite = async (siteId) => {
    if (!window.confirm('Are you sure you want to delete this site?')) return;
    
    try {
      const response = await fetch(`https://property-backend-new.onrender.com/api/construction/sites/${siteId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      const data = await response.json();
      
      if (data.success) {
        fetchSites();
      } else {
        alert('Error: ' + (data.error || 'Failed to delete site'));
      }
    } catch (error) {
      console.error('Error deleting site:', error);
      alert('Failed to delete site');
    }
  };

  const handleViewSite = (site) => {
    setViewingSite(site);
    setShowViewSiteModal(true);
  };

  const handleEditSite = (site) => {
    setEditingSite(site);
    setFormData({
      siteName: site.siteName,
      location: site.location,
      siteType: site.siteType,
      status: site.status,
      startDate: site.startDate ? new Date(site.startDate).toISOString().split('T')[0] : '',
      estimatedEndDate: site.estimatedEndDate ? new Date(site.estimatedEndDate).toISOString().split('T')[0] : '',
      estimatedBudget: site.estimatedBudget || '',
      description: site.description || '',
      projectManager: site.projectManager || ''
    });
    setShowEditSiteModal(true);
  };

  const handleUpdateSite = async (e) => {
    e.preventDefault();
    if (!editingSite) return;

    try {
      const response = await fetch(`https://property-backend-new.onrender.com/api/construction/sites/${editingSite._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (data.success) {
        setShowEditSiteModal(false);
        setEditingSite(null);
        setFormData({
          siteName: '',
          location: '',
          siteType: 'Residential',
          status: 'Active',
          startDate: new Date().toISOString().split('T')[0],
          estimatedEndDate: '',
          estimatedBudget: '',
          description: '',
          projectManager: ''
        });
        fetchSites();
      } else {
        alert('Error: ' + (data.error || 'Failed to update site'));
      }
    } catch (error) {
      console.error('Error updating site:', error);
      alert('Failed to update site');
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">🧾 Reports & Analytics</h2>
        <p className="text-gray-600">Generate comprehensive reports and manage construction sites</p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-4 mb-6 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('reports')}
          className={`pb-3 px-4 font-medium border-b-2 transition-colors ${
            activeTab === 'reports'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-800'
          }`}
        >
          Reports
        </button>
        <button
          onClick={() => setActiveTab('sites')}
          className={`pb-3 px-4 font-medium border-b-2 transition-colors ${
            activeTab === 'sites'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-800'
          }`}
        >
          Sites Management
        </button>
      </div>

      {/* Reports Tab */}
      {activeTab === 'reports' && (
        <>
          {/* Report Type Selector */}
          <div className="flex flex-wrap gap-4 mb-6">
            {reportTypes.map((type) => (
              <button
                key={type.id}
                onClick={() => setActiveReportType(type.id)}
                className={`flex items-center space-x-2 px-4 py-3 rounded-lg transition-all duration-200 ${
                  activeReportType === type.id
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {type.icon}
                <div className="text-left">
                  <div className="font-medium">{type.label}</div>
                  <div className="text-xs opacity-75">{type.description}</div>
                </div>
              </button>
            ))}
          </div>

          {/* Filters */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Report Filters</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                <input
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) => setDateRange({...dateRange, startDate: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                <input
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) => setDateRange({...dateRange, endDate: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Sites</label>
                <select 
                  multiple
                  value={selectedSites}
                  onChange={(e) => setSelectedSites(Array.from(e.target.selectedOptions, option => option.value))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {sites.map((site) => (
                    <option key={site._id} value={site.siteName}>{site.siteName}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Export Actions */}
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold text-gray-800">
              {reportTypes.find(type => type.id === activeReportType)?.label}
            </h3>
            <div className="flex space-x-4">
              <button
                onClick={() => window.print()}
                className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                <Download size={20} />
                <span>Print</span>
              </button>
              <button
                onClick={() => alert('Excel export coming soon')}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Download size={20} />
                <span>Export</span>
              </button>
            </div>
          </div>

          {/* Report Content */}
          <div className="min-h-[400px]">
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : reportData.length === 0 ? (
              <div className="text-center p-8 bg-gray-50 rounded-lg">
                <p className="text-gray-500">No expense data available</p>
              </div>
            ) : (
              <div className="space-y-6">
                {reportData.map((site, index) => (
                  <div key={index} className="bg-white border border-gray-200 rounded-lg p-6">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold text-gray-800">{site.site}</h3>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-blue-600">₹{(site.totalExpenses || 0).toLocaleString('en-IN')}</p>
                        <p className="text-sm text-gray-500">Total Expenses</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                      {Object.entries(site.categories || {}).map(([category, amount]) => (
                        <button
                          key={category}
                          onClick={() => handleViewExpenseDetails(category)}
                          className="text-center p-3 bg-gray-50 rounded-lg hover:bg-blue-50 transition-colors cursor-pointer"
                          title="Click to view details"
                        >
                          <p className="text-sm font-medium text-gray-600 capitalize">{category}</p>
                          <p className="text-lg font-bold text-gray-800">₹{(amount || 0).toLocaleString('en-IN')}</p>
                          <p className="text-xs text-gray-500">
                            {((amount / (site.totalExpenses || 1)) * 100).toFixed(1)}%
                          </p>
                        </button>
                      ))}
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-sm text-gray-500">Last Updated: {site.lastUpdated}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Detailed Expenses Modal - Labor Salary */}
      {showDetailedExpenses && selectedExpenseCategory === 'labor' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white capitalize">Labor Salary Details</h2>
              <button
                onClick={() => setShowDetailedExpenses(false)}
                className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6">
              {/* Site Filter */}
              <div className="mb-6 flex items-center gap-4">
                <label className="text-sm font-medium text-gray-700">Filter by Site:</label>
                <select
                  value={selectedDetailSite}
                  onChange={(e) => setSelectedDetailSite(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Sites</option>
                  {[...new Set(allExpenses.filter(exp => exp.category === selectedExpenseCategory).map(exp => exp.site))].map((siteName) => (
                    <option key={siteName} value={siteName}>{siteName}</option>
                  ))}
                </select>
              </div>

              {getFilteredExpenses().length === 0 ? (
                <div className="text-center p-8 bg-gray-50 rounded-lg">
                  <p className="text-gray-500">No labor expenses found</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-300">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Site Name</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Worker Name</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Work Type</th>
                        <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">Days</th>
                        <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">Daily Wage</th>
                        <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">Total Amount</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Bill #</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Date</th>
                        <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {getFilteredExpenses().map((expense) => (
                        <tr key={expense._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">{expense.site || '-'}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{expense.workerName || '-'}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{expense.workType || '-'}</td>
                          <td className="px-4 py-3 text-sm text-center text-gray-700">{expense.days || '-'}</td>
                          <td className="px-4 py-3 text-sm text-right font-semibold text-gray-900">₹{(expense.dailyWage || 0).toLocaleString('en-IN')}</td>
                          <td className="px-4 py-3 text-sm text-right font-bold text-blue-600">₹{(expense.totalAmount || expense.amount || 0).toLocaleString('en-IN')}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{expense.billNumber || '-'}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{expense.date ? new Date(expense.date).toLocaleDateString('en-IN') : '-'}</td>
                          <td className="px-4 py-3 text-center">
                            <button
                              onClick={() => handleDeleteExpense(expense._id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete expense"
                            >
                              <Trash2 size={18} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Detailed Expenses Modal - Material & Transport */}
      {showDetailedExpenses && selectedExpenseCategory === 'material' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white capitalize">Material & Transport Details</h2>
              <button
                onClick={() => setShowDetailedExpenses(false)}
                className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6">
              {/* Site Filter */}
              <div className="mb-6 flex items-center gap-4">
                <label className="text-sm font-medium text-gray-700">Filter by Site:</label>
                <select
                  value={selectedDetailSite}
                  onChange={(e) => setSelectedDetailSite(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Sites</option>
                  {[...new Set(allExpenses.filter(exp => exp.category === selectedExpenseCategory).map(exp => exp.site))].map((siteName) => (
                    <option key={siteName} value={siteName}>{siteName}</option>
                  ))}
                </select>
              </div>

              {getFilteredExpenses().length === 0 ? (
                <div className="text-center p-8 bg-gray-50 rounded-lg">
                  <p className="text-gray-500">No material expenses found</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-300">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Site Name</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Material Type</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Supplier</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Quantity</th>
                        <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">Transport Cost</th>
                        <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">Total Amount</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Bill #</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Date</th>
                        <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {getFilteredExpenses().map((expense) => (
                        <tr key={expense._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">{expense.site || '-'}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{expense.itemName || '-'}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{expense.supplier || '-'}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{expense.quantity || '-'}</td>
                          <td className="px-4 py-3 text-sm text-right font-semibold text-gray-900">₹{(expense.transportCost || 0).toLocaleString('en-IN')}</td>
                          <td className="px-4 py-3 text-sm text-right font-bold text-blue-600">₹{(expense.totalAmount || expense.amount || 0).toLocaleString('en-IN')}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{expense.billNumber || '-'}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{expense.date ? new Date(expense.date).toLocaleDateString('en-IN') : '-'}</td>
                          <td className="px-4 py-3 text-center">
                            <button
                              onClick={() => handleDeleteExpense(expense._id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete expense"
                            >
                              <Trash2 size={18} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Sites Management Tab */}
      {activeTab === 'sites' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold text-gray-800">Site Management</h3>
            <button
              onClick={() => setShowAddSiteModal(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus size={20} />
              <span>Add New Site</span>
            </button>
          </div>

          {sites.length === 0 ? (
            <div className="text-center p-12 bg-gray-50 rounded-lg">
              <Building2 size={48} className="mx-auto text-gray-400 mb-3" />
              <p className="text-gray-500 text-lg">No sites added yet. Click "Add New Site" to get started.</p>
            </div>
          ) : (
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Site Name</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Location</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Type</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Status</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Budget</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Start Date</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Manager</th>
                      <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {sites.map((site) => (
                      <tr key={site._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{site.siteName}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{site.location}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                            {site.siteType}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            site.status === 'Active' ? 'bg-green-100 text-green-800' :
                            site.status === 'Completed' ? 'bg-blue-100 text-blue-800' :
                            site.status === 'Inactive' ? 'bg-gray-100 text-gray-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {site.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                          ₹{(site.estimatedBudget || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {new Date(site.startDate).toLocaleDateString('en-IN')}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">{site.projectManager || '-'}</td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex justify-center items-center space-x-2">
                            <button
                              onClick={() => handleViewSite(site)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="View Details"
                            >
                              <Eye size={18} />
                            </button>
                            <button
                              onClick={() => handleEditSite(site)}
                              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                              title="Edit"
                            >
                              <Edit size={18} />
                            </button>
                            <button
                              onClick={() => handleDeleteSite(site._id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add Site Modal */}
      {showAddSiteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">Add New Site</h2>
              <button
                onClick={() => setShowAddSiteModal(false)}
                className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleAddSite} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Site Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.siteName}
                    onChange={(e) => setFormData({...formData, siteName: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Site A - Commercial Complex"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location *</label>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({...formData, location: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Mumbai, India"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Site Type *</label>
                  <select
                    value={formData.siteType}
                    onChange={(e) => setFormData({...formData, siteType: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option>Residential</option>
                    <option>Commercial</option>
                    <option>Industrial</option>
                    <option>Mixed-use</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option>Active</option>
                    <option>Inactive</option>
                    <option>Completed</option>
                    <option>On Hold</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Start Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Estimated Budget *</label>
                  <input
                    type="number"
                    required
                    value={formData.estimatedBudget}
                    onChange={(e) => setFormData({...formData, estimatedBudget: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., 5000000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Project Manager</label>
                  <input
                    type="text"
                    value={formData.projectManager}
                    onChange={(e) => setFormData({...formData, projectManager: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  placeholder="Additional site details..."
                />
              </div>

              <div className="flex justify-end space-x-4 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowAddSiteModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Add Site
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Site Details Modal */}
      {showViewSiteModal && viewingSite && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">Site Details</h2>
              <button
                onClick={() => setShowViewSiteModal(false)}
                className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">Site Name</label>
                  <p className="text-lg font-semibold text-gray-900">{viewingSite.siteName}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">Location</label>
                  <p className="text-lg font-semibold text-gray-900">{viewingSite.location}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">Site Type</label>
                  <p className="text-lg font-semibold text-gray-900">{viewingSite.siteType}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">Status</label>
                  <p className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                    viewingSite.status === 'Active' ? 'bg-green-100 text-green-800' :
                    viewingSite.status === 'Completed' ? 'bg-blue-100 text-blue-800' :
                    viewingSite.status === 'Inactive' ? 'bg-gray-100 text-gray-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {viewingSite.status}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">Estimated Budget</label>
                  <p className="text-lg font-semibold text-gray-900">₹{(viewingSite.estimatedBudget || 0).toLocaleString('en-IN')}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">Start Date</label>
                  <p className="text-lg font-semibold text-gray-900">{new Date(viewingSite.startDate).toLocaleDateString('en-IN')}</p>
                </div>
                {viewingSite.estimatedEndDate && (
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-2">Estimated End Date</label>
                    <p className="text-lg font-semibold text-gray-900">{new Date(viewingSite.estimatedEndDate).toLocaleDateString('en-IN')}</p>
                  </div>
                )}
                {viewingSite.projectManager && (
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-2">Project Manager</label>
                    <p className="text-lg font-semibold text-gray-900">{viewingSite.projectManager}</p>
                  </div>
                )}
              </div>
              {viewingSite.description && (
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">Description</label>
                  <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">{viewingSite.description}</p>
                </div>
              )}
              <div className="flex justify-end pt-4 border-t">
                <button
                  onClick={() => setShowViewSiteModal(false)}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Site Modal */}
      {showEditSiteModal && editingSite && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">Edit Site</h2>
              <button
                onClick={() => setShowEditSiteModal(false)}
                className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleUpdateSite} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Site Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.siteName}
                    onChange={(e) => setFormData({...formData, siteName: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location *</label>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({...formData, location: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Site Type *</label>
                  <select
                    value={formData.siteType}
                    onChange={(e) => setFormData({...formData, siteType: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option>Residential</option>
                    <option>Commercial</option>
                    <option>Industrial</option>
                    <option>Mixed-use</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option>Active</option>
                    <option>Inactive</option>
                    <option>Completed</option>
                    <option>On Hold</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Start Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Estimated End Date</label>
                  <input
                    type="date"
                    value={formData.estimatedEndDate}
                    onChange={(e) => setFormData({...formData, estimatedEndDate: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Estimated Budget *</label>
                  <input
                    type="number"
                    required
                    value={formData.estimatedBudget}
                    onChange={(e) => setFormData({...formData, estimatedBudget: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Project Manager</label>
                  <input
                    type="text"
                    value={formData.projectManager}
                    onChange={(e) => setFormData({...formData, projectManager: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows="3"
                />
              </div>

              <div className="flex justify-end space-x-4 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowEditSiteModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Update Site
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsSection;