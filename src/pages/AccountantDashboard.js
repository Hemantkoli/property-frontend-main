import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import {
  IndianRupee,
  TrendingUp,
  TrendingDown,
  FileText,
  Calculator,
  Banknote,
  RefreshCw,
  Download
} from 'lucide-react';

const AccountantDashboard = () => {
  const { t } = useLanguage();

  const [dashboardData, setDashboardData] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    netBalance: 0,
    gstCollected: 0,
    pendingPayments: 0,
    monthlyRevenue: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch expenses
      const expensesResponse = await fetch('https://property-backend-new.onrender.com/api/construction/expenses', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const expensesData = await expensesResponse.json();

      // Fetch income
      const incomeResponse = await fetch('https://property-backend-new.onrender.com/api/construction/income', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const incomeData = await incomeResponse.json();

      // Calculate totals
      const totalExpenses = expensesData.expenses?.reduce((sum, exp) => sum + exp.amount, 0) || 0;
      const totalIncome = incomeData.income?.reduce((sum, inc) => sum + inc.amount, 0) || 0;

      setDashboardData({
        totalIncome,
        totalExpenses,
        netBalance: totalIncome - totalExpenses,
        gstCollected: 0, // TODO: fetch GST data
        pendingPayments: 0, // TODO: fetch pending payments
        monthlyRevenue: [] // TODO: fetch monthly data
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statsCards = [
    {
      title: 'Total Income',
      value: `₹${dashboardData.totalIncome.toLocaleString('en-IN')}`,
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: 'Total Expenses',
      value: `₹${dashboardData.totalExpenses.toLocaleString('en-IN')}`,
      icon: TrendingDown,
      color: 'text-red-600',
      bgColor: 'bg-red-100'
    },
    {
      title: 'Net Balance',
      value: `₹${dashboardData.netBalance.toLocaleString('en-IN')}`,
      icon: IndianRupee,
      color: dashboardData.netBalance >= 0 ? 'text-green-600' : 'text-red-600',
      bgColor: dashboardData.netBalance >= 0 ? 'bg-green-100' : 'bg-red-100'
    },
    {
      title: 'GST Collected',
      value: `₹${dashboardData.gstCollected.toLocaleString('en-IN')}`,
      icon: Calculator,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    }
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{t('financeDashboard')}</h1>
          <p className="text-gray-600 mt-1">{t('financeDashboardDesc')}</p>
        </div>
        <button
          onClick={loadDashboardData}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <RefreshCw className="h-4 w-4" />
          {t('refresh')}
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((card, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{card.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{card.value}</p>
              </div>
              <div className={`p-3 rounded-full ${card.bgColor}`}>
                <card.icon className={`h-6 w-6 ${card.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">{t('quickActions')}</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="flex flex-col items-center gap-2 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <Banknote className="h-8 w-8 text-green-600" />
            <span className="text-sm font-medium">{t('newPayment')}</span>
          </button>
          <button className="flex flex-col items-center gap-2 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <FileText className="h-8 w-8 text-blue-600" />
            <span className="text-sm font-medium">{t('gstInvoice')}</span>
          </button>
          <button className="flex flex-col items-center gap-2 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <Calculator className="h-8 w-8 text-purple-600" />
            <span className="text-sm font-medium">{t('salaryCalculation')}</span>
          </button>
          <button className="flex flex-col items-center gap-2 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <Download className="h-8 w-8 text-orange-600" />
            <span className="text-sm font-medium">{t('exportReports')}</span>
          </button>
        </div>
      </div>

      {/* Recent Transactions Placeholder */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">{t('recentTransactions')}</h2>
        <div className="text-center py-8 text-gray-500">
          {t('noRecentTransactions')}
        </div>
      </div>
    </div>
  );
};

export default AccountantDashboard;