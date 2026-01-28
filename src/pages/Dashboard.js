import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { 
  Building, 
  Users, 
  TrendingUp, 
  Bell, 
  IndianRupee, 
  FileText,
  Calendar,
  MessageSquare,
  ArrowUpCircle,
  ArrowDownCircle,
  RefreshCw
} from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();

  // Redirect Accountant to AccountantDashboard
  useEffect(() => {
    if (user?.role === 'Accountant') {
      navigate('/accountant-dashboard');
    } else if (user?.role === 'Engineer') {
      navigate('/engineer-dashboard');
    }
  }, [user, navigate]);
  
  // State for dashboard data
  const [dashboardData, setDashboardData] = useState({
    stats: {
      totalPlots: 0,
      totalAgents: 0,
      totalAdvanceIn: 0,
      totalAdvanceOut: 0,
      netBalance: 0,
      pendingConversions: 0
    },
    recentTransactions: [],
    upcomingReminders: []
  });
  const [loading, setLoading] = useState(true);

  // Load dashboard data from backend
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch construction expenses
      const expensesResponse = await fetch('https://property-backend-new.onrender.com/api/construction/expenses', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const expensesData = await expensesResponse.json();

      // Fetch construction income
      const incomeResponse = await fetch('https://property-backend-new.onrender.com/api/construction/income', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const incomeData = await incomeResponse.json();

      // Fetch construction sites
      const sitesResponse = await fetch('https://property-backend-new.onrender.com/api/construction/sites', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const sitesData = await sitesResponse.json();

      // Process data
      const expenses = expensesData.success ? expensesData.expenses || [] : [];
      const incomes = incomeData.success ? incomeData.income || [] : [];
      const sites = sitesData.success ? sitesData.sites || [] : [];

      // Calculate totals
      const totalExpenses = expenses.reduce((sum, exp) => sum + (exp.totalAmount || exp.amount || 0), 0);
      const totalIncome = incomes.reduce((sum, inc) => sum + (inc.totalAmount || inc.amount || 0), 0);
      const netBalance = totalIncome - totalExpenses;

      // Get recent transactions (combined expenses and income, latest 10)
      const allTransactions = [
        ...expenses.map(exp => ({
          _id: exp._id,
          customerName: exp.site || 'General',
          transactionType: 'Expense',
          amount: exp.totalAmount || exp.amount || 0,
          transactionDate: exp.date || new Date().toISOString(),
          status: 'Completed',
          category: exp.category
        })),
        ...incomes.map(inc => ({
          _id: inc._id,
          customerName: inc.site || 'General',
          transactionType: 'Income',
          amount: inc.totalAmount || inc.amount || 0,
          transactionDate: inc.date || new Date().toISOString(),
          status: 'Completed',
          category: inc.category
        }))
      ].sort((a, b) => new Date(b.transactionDate) - new Date(a.transactionDate)).slice(0, 10);

      // Get pending items (sites that are ongoing)
      const pendingItems = sites.filter(site => site.status === 'Active' || site.status === 'On Hold');

      setDashboardData({
        stats: {
          totalPlots: sites.length,
          totalAgents: 0, // Will be calculated from users/agents
          totalAdvanceIn: totalIncome,
          totalAdvanceOut: totalExpenses,
          netBalance: netBalance,
          pendingConversions: pendingItems.length
        },
        recentTransactions: allTransactions,
        upcomingReminders: pendingItems.slice(0, 5).map((site, index) => ({
          id: site._id || index,
          title: `Site: ${site.siteName}`,
          customer: site.projectManager || 'TBD',
          date: site.startDate ? new Date(site.startDate).toLocaleDateString('en-IN') : 'TBD',
          type: 'site',
          status: site.status
        }))
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      // Fallback to empty data
      setDashboardData({
        stats: {
          totalPlots: 0,
          totalAgents: 0,
          totalAdvanceIn: 0,
          totalAdvanceOut: 0,
          netBalance: 0,
          pendingConversions: 0
        },
        recentTransactions: [],
        upcomingReminders: []
      });
    } finally {
      setLoading(false);
    }
  };

  const generateRemindersFromTransactions = (pendingConversions) => {
    if (!Array.isArray(pendingConversions)) return [];
    return pendingConversions.slice(0, 5);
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
  
  // Calculate stats with real data
  const stats = [
    {
      title: t('totalPlots'),
      value: dashboardData.stats.totalPlots.toString(),
      change: '+12%',
      changeType: 'positive',
      icon: Building,
      color: 'bg-blue-500'
    },
    {
      title: t('totalAgents'),
      value: dashboardData.stats.totalAgents.toString(),
      change: '+3',
      changeType: 'positive',
      icon: Users,
      color: 'bg-green-500'
    },
    {
      title: t('advanceIn'),
      value: formatCurrency(dashboardData.stats.totalAdvanceIn),
      change: '+15%',
      changeType: 'positive',
      icon: ArrowUpCircle,
      color: 'bg-green-600'
    },
    {
      title: t('advanceOut'),
      value: formatCurrency(dashboardData.stats.totalAdvanceOut),
      change: '+8%',
      changeType: 'positive',
      icon: ArrowDownCircle,
      color: 'bg-red-500'
    },
    {
      title: t('netBalance'),
      value: formatCurrency(Math.abs(dashboardData.stats.netBalance)),
      change: dashboardData.stats.netBalance >= 0 ? t('profit') : t('outstanding'),
      changeType: dashboardData.stats.netBalance >= 0 ? 'positive' : 'negative',
      icon: TrendingUp,
      color: dashboardData.stats.netBalance >= 0 ? 'bg-purple-500' : 'bg-orange-500'
    },
    {
      title: t('pendingConversions'),
      value: dashboardData.stats.pendingConversions.toString(),
      change: '-2',
      changeType: 'negative',
      icon: Bell,
      color: 'bg-orange-500'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-lg p-6 text-white">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold mb-2">{t('welcomeBack')}</h1>
            <p className="text-primary-100">
              {t('companyWelcome')}
            </p>
            <p className="text-sm text-primary-200 mt-1">
              {t('companyAddress')} | {t('gstin')}: 27DNJPK9124G1ZR
            </p>
          </div>
          <button
            onClick={loadDashboardData}
            className="flex items-center gap-2 px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-colors"
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            {t('refresh')}
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-xl font-bold text-gray-900 mt-1">{stat.value}</p>
                <p className={`text-xs mt-1 ${
                  stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {stat.change}
                </p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="h-5 w-5 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Transactions */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">{t('recentTransactions')}</h3>
              <FileText className="h-5 w-5 text-gray-400" />
            </div>
          </div>
          <div className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('type')}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('customer')}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('amount')}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('status')}
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {dashboardData.recentTransactions.map((transaction) => (
                    <tr key={transaction._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        <span className={`flex items-center gap-2 ${
                          transaction.transactionType === 'Income' 
                            ? 'text-green-600' 
                            : 'text-red-600'
                        }`}>
                          {transaction.transactionType === 'Income' ? (
                            <ArrowUpCircle className="h-4 w-4" />
                          ) : (
                            <ArrowDownCircle className="h-4 w-4" />
                          )}
                          {transaction.transactionType}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {transaction.customerName} {transaction.category && `(${transaction.category})`}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(transaction.amount)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          transaction.status === 'Completed' 
                            ? 'bg-green-100 text-green-800'
                            : transaction.status === 'Pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {transaction.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {dashboardData.recentTransactions.length === 0 && (
                    <tr>
                      <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                        {t('noRecentTransactions')}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Upcoming Reminders */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">{t('upcomingReminders')}</h3>
              <Calendar className="h-5 w-5 text-gray-400" />
            </div>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {dashboardData.upcomingReminders.map((reminder) => (
                <div key={reminder.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className={`p-2 rounded-full ${
                    reminder.status === 'Active' 
                      ? 'bg-green-100 text-green-600'
                      : reminder.status === 'On Hold'
                      ? 'bg-orange-100 text-orange-600'
                      : reminder.status === 'Completed'
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    <Building className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{reminder.title}</p>
                    <p className="text-sm text-gray-500">{t('projectManager')}: {reminder.customer}</p>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-xs text-gray-400">{reminder.date}</p>
                      <p className={`text-xs font-medium px-2 py-1 rounded ${
                        reminder.status === 'Active' 
                          ? 'bg-green-100 text-green-800'
                          : reminder.status === 'On Hold'
                          ? 'bg-orange-100 text-orange-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {reminder.status}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
              {dashboardData.upcomingReminders.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  {t('noUpcomingReminders')}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('quickActions')}</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button 
            onClick={() => navigate('/plot-management')}
            className="flex flex-col items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
          >
            <Building className="h-8 w-8 text-blue-600 mb-2" />
            <span className="text-sm font-medium text-blue-700">{t('addPlot')}</span>
          </button>
          <button 
            onClick={() => navigate('/employee-module')}
            className="flex flex-col items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
          >
            <Users className="h-8 w-8 text-green-600 mb-2" />
            <span className="text-sm font-medium text-green-700">{t('addAgent')}</span>
          </button>
          <button 
            onClick={() => navigate('/gst-billing')}
            className="flex flex-col items-center p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
          >
            <FileText className="h-8 w-8 text-purple-600 mb-2" />
            <span className="text-sm font-medium text-purple-700">{t('generateBill')}</span>
          </button>
          <button 
            onClick={() => navigate('/investor-messages')}
            className="flex flex-col items-center p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors"
          >
            <MessageSquare className="h-8 w-8 text-orange-600 mb-2" />
            <span className="text-sm font-medium text-orange-700">{t('sendMessage')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;