import React, { useState, useEffect } from 'react';
import { 
  BarChart3, Download, FileText, TrendingUp, Calendar, 
  ArrowUpCircle, ArrowDownCircle, Clock, CheckCircle, 
  Filter, RefreshCw, Eye, Search, DollarSign,
  Plus, Edit, Trash2, Save, X
} from 'lucide-react';

const Reports = () => {
  // State management
  const [activeTab, setActiveTab] = useState('summary');
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState('month'); // daily, week, month, year, custom
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Advance Transactions Management State
  const [transactions, setTransactions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [transactionSearchTerm, setTransactionSearchTerm] = useState('');
  const [transactionTypeFilter, setTransactionTypeFilter] = useState('all');

  // Form state for add/edit transaction
  const [formData, setFormData] = useState({
    customerName: '',
    plotNumber: '',
    transactionType: 'Advance In',
    amount: '',
    transactionDate: new Date().toISOString().split('T')[0],
    paymentMode: 'Cash',
    description: '',
    customerContact: '',
    expectedConversionDate: ''
  });
  
  // Analytics data
  const [advanceData, setAdvanceData] = useState({
    summary: {
      totalAdvanceIn: 0,
      totalAdvanceOut: 0,
      netBalance: 0,
      pendingConversions: 0
    },
    dailyTransactions: [],
    monthlyTransactions: [],
    pendingConversions: [],
    recentTransactions: []
  });

  // Mock data for development - Replace with API calls
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        // Fetch analytics summary
        const analyticsResponse = await fetch('https://property-backend-new.onrender.com/api/reports/analytics', {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        const analyticsData = await analyticsResponse.json();
        
        // Fetch daily data
        const dailyResponse = await fetch(`https://property-backend-new.onrender.com/api/reports/daily?days=30`, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        const dailyData = await dailyResponse.json();
        
        // Fetch monthly data
        const monthlyResponse = await fetch(`https://property-backend-new.onrender.com/api/reports/monthly?months=12`, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        const monthlyData = await monthlyResponse.json();
        
        // Fetch pending conversions
        const pendingResponse = await fetch('https://property-backend-new.onrender.com/api/reports/pending-conversions', {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        const pendingData = await pendingResponse.json();

        // Fetch all transactions
        const transactionsResponse = await fetch('https://property-backend-new.onrender.com/api/advance-transactions', {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        const transactionsData = await transactionsResponse.json();

        if (analyticsData.success && dailyData.success && monthlyData.success && pendingData.success) {
          setAdvanceData({
            summary: analyticsData.analytics,
            dailyTransactions: dailyData.dailyData || [],
            monthlyTransactions: monthlyData.monthlyData || [],
            pendingConversions: pendingData.pendingConversions || [],
            recentTransactions: (dailyData.dailyData || []).slice(-10).reverse()
          });
        } else {
          // Fallback to mock data if API fails
          const mockData = generateMockAnalytics();
          setAdvanceData(mockData);
        }

        if (transactionsData.success) {
          setTransactions(transactionsData.transactions);
        }
      } catch (error) {
        console.error('Error loading data:', error);
        // Fallback to mock data
        const mockData = generateMockAnalytics();
        setAdvanceData(mockData);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [dateRange, customStartDate, customEndDate]);

  const loadAdvanceAnalytics = async () => {
    setLoading(true);
    try {
      // Fetch analytics summary
      const analyticsResponse = await fetch('https://property-backend-new.onrender.com/api/reports/analytics', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const analyticsData = await analyticsResponse.json();
      
      // Fetch daily data
      const dailyResponse = await fetch(`https://property-backend-new.onrender.com/api/reports/daily?days=30`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const dailyData = await dailyResponse.json();
      
      // Fetch monthly data
      const monthlyResponse = await fetch(`https://property-backend-new.onrender.com/api/reports/monthly?months=12`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const monthlyData = await monthlyResponse.json();
      
      // Fetch pending conversions
      const pendingResponse = await fetch('https://property-backend-new.onrender.com/api/reports/pending-conversions', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const pendingData = await pendingResponse.json();

      if (analyticsData.success && dailyData.success && monthlyData.success && pendingData.success) {
        setAdvanceData({
          summary: analyticsData.analytics,
          dailyTransactions: dailyData.dailyData || [],
          monthlyTransactions: monthlyData.monthlyData || [],
          pendingConversions: pendingData.pendingConversions || [],
          recentTransactions: (dailyData.dailyData || []).slice(-10).reverse()
        });
      } else {
        // Fallback to mock data if API fails
        const mockData = generateMockAnalytics();
        setAdvanceData(mockData);
      }
    } catch (error) {
      console.error('Error loading analytics:', error);
      // Fallback to mock data
      const mockData = generateMockAnalytics();
      setAdvanceData(mockData);
    } finally {
      setLoading(false);
    }
  };

  const generateMockAnalytics = () => {
    const today = new Date();
    const dailyData = [];
    const monthlyData = [];
    
    // Generate daily data for last 30 days
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      dailyData.push({
        date: date.toISOString().split('T')[0],
        advanceIn: Math.floor(Math.random() * 100000) + 10000,
        advanceOut: Math.floor(Math.random() * 50000) + 5000,
        transactions: Math.floor(Math.random() * 5) + 1
      });
    }
    
    // Generate monthly data for last 12 months
    for (let i = 11; i >= 0; i--) {
      const date = new Date(today);
      date.setMonth(date.getMonth() - i);
      monthlyData.push({
        month: date.toLocaleString('default', { month: 'long', year: 'numeric' }),
        advanceIn: Math.floor(Math.random() * 1000000) + 200000,
        advanceOut: Math.floor(Math.random() * 500000) + 100000,
        transactions: Math.floor(Math.random() * 50) + 10
      });
    }

    const pendingConversions = [
      {
        id: 1,
        customerName: 'राजेश शर्मा',
        plotNumber: 'P-101',
        advanceAmount: 150000,
        advanceDate: '2024-10-15',
        type: 'Advance Received',
        daysWaiting: 18,
        expectedConversion: '2024-11-20'
      },
      {
        id: 2,
        customerName: 'सुनीता पाटील',
        plotNumber: 'P-205',
        advanceAmount: 75000,
        advanceDate: '2024-10-20',
        type: 'Advance Given',
        daysWaiting: 13,
        expectedConversion: '2024-11-25'
      },
      {
        id: 3,
        customerName: 'अमित कुमार',
        plotNumber: 'P-303',
        advanceAmount: 200000,
        advanceDate: '2024-10-01',
        type: 'Advance Received',
        daysWaiting: 32,
        expectedConversion: '2024-11-15'
      }
    ];

    const totalAdvanceIn = dailyData.reduce((sum, day) => sum + day.advanceIn, 0);
    const totalAdvanceOut = dailyData.reduce((sum, day) => sum + day.advanceOut, 0);

    return {
      summary: {
        totalAdvanceIn,
        totalAdvanceOut,
        netBalance: totalAdvanceIn - totalAdvanceOut,
        pendingConversions: pendingConversions.length
      },
      dailyTransactions: dailyData,
      monthlyTransactions: monthlyData,
      pendingConversions,
      recentTransactions: dailyData.slice(-10).reverse()
    };
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  const getDaysColor = (days) => {
    if (days > 30) return 'text-red-600 bg-red-100';
    if (days > 15) return 'text-orange-600 bg-orange-100';
    return 'text-green-600 bg-green-100';
  };

  const handleConvertToSale = async (transactionId) => {
    try {
      const response = await fetch(`https://property-backend-new.onrender.com/api/advance-transactions/${transactionId}/convert`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          notes: 'Converted to final sale'
        })
      });

      const data = await response.json();
      if (data.success) {
        // Refresh the data after conversion
        loadAdvanceAnalytics();
        alert('✅ Transaction successfully converted to sale!');
      } else {
        alert('❌ Failed to convert transaction: ' + data.message);
      }
    } catch (error) {
      console.error('Error converting transaction:', error);
      alert('❌ Error converting transaction. Please try again.');
    }
  };

  // Transaction Management Functions
  const loadTransactions = async () => {
    setLoading(true);
    try {
      const response = await fetch('https://property-backend-new.onrender.com/api/advance-transactions', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setTransactions(data.transactions);
      }
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const url = editingTransaction 
        ? `https://property-backend-new.onrender.com/api/advance-transactions/${editingTransaction._id}`
        : 'https://property-backend-new.onrender.com/api/advance-transactions';
      
      const method = editingTransaction ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      if (data.success) {
        await loadTransactions();
        await loadAdvanceAnalytics(); // Refresh analytics
        setShowModal(false);
        setEditingTransaction(null);
        resetForm();
        alert('✅ Transaction saved successfully!');
      } else {
        alert('❌ Error: ' + data.message);
      }
    } catch (error) {
      console.error('Error saving transaction:', error);
      alert('❌ Error saving transaction. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this transaction?')) {
      return;
    }

    try {
      const response = await fetch(`https://property-backend-new.onrender.com/api/advance-transactions/${id}`, {
        method: 'DELETE'
      });

      const data = await response.json();
      if (data.success) {
        await loadTransactions();
        await loadAdvanceAnalytics(); // Refresh analytics
        alert('✅ Transaction deleted successfully!');
      } else {
        alert('❌ Error: ' + data.message);
      }
    } catch (error) {
      console.error('Error deleting transaction:', error);
      alert('❌ Error deleting transaction. Please try again.');
    }
  };

  const handleEdit = (transaction) => {
    setEditingTransaction(transaction);
    setFormData({
      customerName: transaction.customerName,
      plotNumber: transaction.plotNumber || '',
      transactionType: transaction.transactionType,
      amount: transaction.amount.toString(),
      transactionDate: transaction.transactionDate.split('T')[0],
      paymentMode: transaction.paymentMode,
      description: transaction.description || '',
      customerContact: transaction.customerContact || '',
      expectedConversionDate: transaction.expectedConversionDate ? transaction.expectedConversionDate.split('T')[0] : ''
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      customerName: '',
      plotNumber: '',
      transactionType: 'Advance In',
      amount: '',
      transactionDate: new Date().toISOString().split('T')[0],
      paymentMode: 'Cash',
      description: '',
      customerContact: '',
      expectedConversionDate: ''
    });
  };

  const openAddModal = () => {
    setEditingTransaction(null);
    resetForm();
    setShowModal(true);
  };

  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = transactionSearchTerm === '' || 
                         transaction.customerName.toLowerCase().includes(transactionSearchTerm.toLowerCase()) ||
                         (transaction.plotNumber && transaction.plotNumber.toLowerCase().includes(transactionSearchTerm.toLowerCase()));
    const matchesType = transactionTypeFilter === 'all' || transaction.transactionType === transactionTypeFilter;
    return matchesSearch && matchesType;
  });

  const filteredPendingConversions = advanceData.pendingConversions.filter(item => {
    const matchesSearch = searchTerm === '' || 
                         item.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (item.plotNumber && item.plotNumber.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'received' && item.transactionType === 'Advance In') ||
                         (statusFilter === 'given' && item.transactionType === 'Advance Out');
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Advance Transaction Reports</h1>
          <p className="text-gray-600">Complete analytics for advance transactions and conversions</p>
        </div>
        <button
          onClick={loadAdvanceAnalytics}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          disabled={loading}
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'summary', label: 'Summary Overview', icon: BarChart3 },
              { id: 'transactions', label: 'Transaction Analytics', icon: TrendingUp },
              { id: 'pending', label: 'Pending Conversions', icon: Clock },
              { id: 'manage', label: 'Manage Transactions', icon: DollarSign },
              { id: 'reports', label: 'Export Reports', icon: Download }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'summary' && (
            <div className="space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-600 text-sm font-medium">Total Advance In</p>
                      <p className="text-green-900 text-2xl font-bold">
                        {formatCurrency(advanceData.summary.totalAdvanceIn)}
                      </p>
                      <p className="text-green-600 text-xs mt-1">How much advance received</p>
                    </div>
                    <ArrowUpCircle className="h-12 w-12 text-green-600" />
                  </div>
                </div>

                <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-6 border border-red-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-red-600 text-sm font-medium">Total Advance Out</p>
                      <p className="text-red-900 text-2xl font-bold">
                        {formatCurrency(advanceData.summary.totalAdvanceOut)}
                      </p>
                      <p className="text-red-600 text-xs mt-1">How much advance given</p>
                    </div>
                    <ArrowDownCircle className="h-12 w-12 text-red-600" />
                  </div>
                </div>

                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-600 text-sm font-medium">Net Balance</p>
                      <p className={`text-2xl font-bold ${
                        advanceData.summary.netBalance >= 0 ? 'text-blue-900' : 'text-red-900'
                      }`}>
                        {formatCurrency(Math.abs(advanceData.summary.netBalance))}
                      </p>
                      <p className="text-blue-600 text-xs mt-1">
                        {advanceData.summary.netBalance >= 0 ? 'Profit' : 'Outstanding'}
                      </p>
                    </div>
                    <DollarSign className="h-12 w-12 text-blue-600" />
                  </div>
                </div>

                <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-6 border border-orange-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-orange-600 text-sm font-medium">Pending Conversions</p>
                      <p className="text-orange-900 text-2xl font-bold">
                        {advanceData.summary.pendingConversions}
                      </p>
                      <p className="text-orange-600 text-xs mt-1">Awaiting Final Sale</p>
                    </div>
                    <Clock className="h-12 w-12 text-orange-600" />
                  </div>
                </div>
              </div>

              {/* Recent Transactions */}
              <div className="bg-white rounded-lg border">
                <div className="px-6 py-4 border-b">
                  <h3 className="text-lg font-semibold text-gray-900">Recent Daily Transactions</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Advance In</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Advance Out</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Net</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Transactions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {advanceData.recentTransactions.map((day, index) => (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm text-gray-900">{formatDate(day._id || day.date)}</td>
                          <td className="px-6 py-4 text-sm text-green-600 font-medium">
                            {formatCurrency(day.advanceIn)}
                          </td>
                          <td className="px-6 py-4 text-sm text-red-600 font-medium">
                            {formatCurrency(day.advanceOut)}
                          </td>
                          <td className={`px-6 py-4 text-sm font-medium ${
                            (day.advanceIn - day.advanceOut) >= 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {formatCurrency(Math.abs(day.advanceIn - day.advanceOut))}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">{day.transactions}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'transactions' && (
            <div className="space-y-6">
              {/* Date Range Selector */}
              <div className="flex flex-wrap gap-4 items-center">
                <div className="flex gap-2">
                  {['daily', 'month', 'year'].map((range) => (
                    <button
                      key={range}
                      onClick={() => setDateRange(range)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium ${
                        dateRange === range
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {range.charAt(0).toUpperCase() + range.slice(1)}
                    </button>
                  ))}
                </div>
                
                {dateRange === 'custom' && (
                  <div className="flex gap-2 items-center">
                    <input
                      type="date"
                      value={customStartDate}
                      onChange={(e) => setCustomStartDate(e.target.value)}
                      className="border rounded-lg px-3 py-2 text-sm"
                    />
                    <span className="text-gray-500">to</span>
                    <input
                      type="date"
                      value={customEndDate}
                      onChange={(e) => setCustomEndDate(e.target.value)}
                      className="border rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                )}
              </div>

              {/* Transaction Chart Placeholder */}
              <div className="bg-white rounded-lg border p-6">
                <h3 className="text-lg font-semibold mb-4">
                  {dateRange === 'daily' ? 'Daily' : 'Monthly'} Transaction Flow
                </h3>
                <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                  <div className="text-center text-gray-500">
                    <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>Chart visualization will be implemented here</p>
                    <p className="text-sm">(Integration with Chart.js or similar library)</p>
                  </div>
                </div>
              </div>

              {/* Monthly Summary Table */}
              <div className="bg-white rounded-lg border">
                <div className="px-6 py-4 border-b">
                  <h3 className="text-lg font-semibold text-gray-900">Monthly Breakdown</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Month</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Advance In</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Advance Out</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Net Profit</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Transactions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {advanceData.monthlyTransactions.slice(-6).map((month, index) => (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">{month.month}</td>
                          <td className="px-6 py-4 text-sm text-green-600 font-medium">
                            {formatCurrency(month.advanceIn)}
                          </td>
                          <td className="px-6 py-4 text-sm text-red-600 font-medium">
                            {formatCurrency(month.advanceOut)}
                          </td>
                          <td className={`px-6 py-4 text-sm font-medium ${
                            (month.advanceIn - month.advanceOut) >= 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {formatCurrency(Math.abs(month.advanceIn - month.advanceOut))}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">{month.transactions}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'pending' && (
            <div className="space-y-6">
              {/* Search and Filter */}
              <div className="flex flex-wrap gap-4 items-center">
                <div className="flex-1 min-w-64">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search by customer name or plot number..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Types</option>
                  <option value="received">Advance Received</option>
                  <option value="given">Advance Given</option>
                </select>
              </div>

              {/* Pending Conversions List */}
              <div className="bg-white rounded-lg border">
                <div className="px-6 py-4 border-b">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Pending Conversions ({filteredPendingConversions.length})
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Transactions awaiting final sale completion
                  </p>
                </div>
                <div className="divide-y divide-gray-200">
                  {filteredPendingConversions.map((item) => (
                    <div key={item.id} className="p-6 hover:bg-gray-50">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-4">
                            <div>
                              <h4 className="text-lg font-medium text-gray-900">{item.customerName}</h4>
                              <p className="text-sm text-gray-600">Plot: {item.plotNumber}</p>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              item.transactionType === 'Advance In' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {item.transactionType === 'Advance In' ? 'Advance Received' : 'Advance Given'}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
                            <div>
                              <span className="text-gray-500">Amount:</span>
                              <span className="ml-2 font-medium">{formatCurrency(item.amount)}</span>
                            </div>
                            <div>
                              <span className="text-gray-500">Advance Date:</span>
                              <span className="ml-2 font-medium">{formatDate(item.transactionDate)}</span>
                            </div>
                            <div>
                              <span className="text-gray-500">Days Waiting:</span>
                              <span className={`ml-2 px-2 py-1 rounded text-xs font-medium ${getDaysColor(item.daysWaiting)}`}>
                                {item.daysWaiting} days
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-500">Expected:</span>
                              <span className="ml-2 font-medium">{item.expectedConversionDate ? formatDate(item.expectedConversionDate) : 'TBD'}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button className="p-2 text-gray-400 hover:text-blue-600">
                            <Eye className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={() => handleConvertToSale(item._id)}
                            className="px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
                          >
                            Convert to Sale
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'manage' && (
            <div className="space-y-6">
              {/* Header with Add Button */}
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Manage Advance Transactions</h3>
                  <p className="text-gray-600">Add, edit, and manage all advance payment transactions</p>
                </div>
                <button
                  onClick={openAddModal}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <Plus className="h-4 w-4" />
                  Add Transaction
                </button>
              </div>

              {/* Search and Filter */}
              <div className="bg-white rounded-lg shadow p-4">
                <div className="flex flex-wrap gap-4 items-center">
                  <div className="flex-1 min-w-64">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search by customer name or plot number..."
                        value={transactionSearchTerm}
                        onChange={(e) => setTransactionSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                  <select
                    value={transactionTypeFilter}
                    onChange={(e) => setTransactionTypeFilter(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">All Types</option>
                    <option value="Advance In">Advance In</option>
                    <option value="Advance Out">Advance Out</option>
                  </select>
                </div>
              </div>

              {/* Transactions Table */}
              <div className="bg-white rounded-lg shadow">
                <div className="p-6 border-b">
                  <h4 className="text-lg font-semibold text-gray-900">
                    All Transactions ({filteredTransactions.length})
                  </h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Plot</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payment Mode</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {filteredTransactions.map((transaction) => (
                        <tr key={transaction._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <div className="text-sm font-medium text-gray-900">{transaction.customerName}</div>
                            {transaction.customerContact && (
                              <div className="text-sm text-gray-500">{transaction.customerContact}</div>
                            )}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">{transaction.plotNumber || 'N/A'}</td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              transaction.transactionType === 'Advance In' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {transaction.transactionType === 'Advance In' ? (
                                <span className="flex items-center gap-1">
                                  <ArrowUpCircle className="h-3 w-3" />
                                  Advance In
                                </span>
                              ) : (
                                <span className="flex items-center gap-1">
                                  <ArrowDownCircle className="h-3 w-3" />
                                  Advance Out
                                </span>
                              )}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">
                            {formatCurrency(transaction.amount)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {formatDate(transaction.transactionDate)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">{transaction.paymentMode}</td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              transaction.status === 'Pending' 
                                ? 'bg-yellow-100 text-yellow-800' 
                                : 'bg-green-100 text-green-800'
                            }`}>
                              {transaction.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleEdit(transaction)}
                                className="p-1 text-blue-600 hover:text-blue-800"
                                title="Edit"
                              >
                                <Edit className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(transaction._id)}
                                className="p-1 text-red-600 hover:text-red-800"
                                title="Delete"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredTransactions.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      No transactions found. Add your first transaction to get started.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-white rounded-lg border p-6">
                  <div className="flex items-center justify-between mb-4">
                    <FileText className="h-8 w-8 text-blue-600" />
                    <Download className="h-5 w-5 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Advance Summary Report</h3>
                  <p className="text-gray-600 text-sm mt-2">Complete advance in/out summary with analytics</p>
                  <button className="w-full mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    Download PDF
                  </button>
                </div>

                <div className="bg-white rounded-lg border p-6">
                  <div className="flex items-center justify-between mb-4">
                    <TrendingUp className="h-8 w-8 text-green-600" />
                    <Download className="h-5 w-5 text-green-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Transaction Flow Report</h3>
                  <p className="text-gray-600 text-sm mt-2">Daily/Monthly transaction flow analysis</p>
                  <button className="w-full mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                    Export Excel
                  </button>
                </div>

                <div className="bg-white rounded-lg border p-6">
                  <div className="flex items-center justify-between mb-4">
                    <Clock className="h-8 w-8 text-orange-600" />
                    <Download className="h-5 w-5 text-orange-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Pending Conversions Report</h3>
                  <p className="text-gray-600 text-sm mt-2">Detailed pending conversion tracking</p>
                  <button className="w-full mt-4 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700">
                    Generate Report
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Transaction Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">
                  {editingTransaction ? 'Edit Transaction' : 'Add New Transaction'}
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.customerName}
                    onChange={(e) => setFormData({...formData, customerName: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter customer name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Plot Number
                  </label>
                  <input
                    type="text"
                    value={formData.plotNumber}
                    onChange={(e) => setFormData({...formData, plotNumber: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter plot number"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Transaction Type *
                  </label>
                  <select
                    required
                    value={formData.transactionType}
                    onChange={(e) => setFormData({...formData, transactionType: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="Advance In">Advance In (Received)</option>
                    <option value="Advance Out">Advance Out (Given)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Amount *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.amount}
                    onChange={(e) => setFormData({...formData, amount: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter amount"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Transaction Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.transactionDate}
                    onChange={(e) => setFormData({...formData, transactionDate: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Mode
                  </label>
                  <select
                    value={formData.paymentMode}
                    onChange={(e) => setFormData({...formData, paymentMode: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="Cash">Cash</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cheque">Cheque</option>
                    <option value="UPI">UPI</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Customer Contact
                  </label>
                  <input
                    type="tel"
                    value={formData.customerContact}
                    onChange={(e) => setFormData({...formData, customerContact: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter contact number"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Expected Conversion Date
                  </label>
                  <input
                    type="date"
                    value={formData.expectedConversionDate}
                    onChange={(e) => setFormData({...formData, expectedConversionDate: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter transaction description"
                />
              </div>

              <div className="flex justify-end gap-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  {loading ? 'Saving...' : 'Save Transaction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;