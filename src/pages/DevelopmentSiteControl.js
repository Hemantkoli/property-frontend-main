import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  Eye, 
  BarChart3, 
  PieChart,
  DollarSign,
  Truck,
  Users,
  Wrench,
  MapPin,
  Calendar,
  Filter,
  Download
} from 'lucide-react';
import ExpenseTracker from '../components/development/ExpenseTracker';
import SiteProfitChart from '../components/development/SiteProfitChart';
import WorkTypeReports from '../components/development/WorkTypeReports';
import DeveloperDashboard from '../components/development/DeveloperDashboard';
import { useLanguage } from '../context/LanguageContext';

const DevelopmentSiteControl = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sites, setSites] = useState([]);
  const [totalProfit, setTotalProfit] = useState(0);
  const [totalExpense, setTotalExpense] = useState(0);
  const [loading, setLoading] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    fetchSiteData();
  }, []);

  const fetchSiteData = async () => {
    setLoading(true);
    try {
      // Fetch construction sites that will be used in development
      const response = await fetch('https://property-backend-new.onrender.com/api/construction/sites', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      
      if (data.success && data.sites) {
        // Transform construction sites to include profit/loss info
        const transformedSites = data.sites.map(site => ({
          id: site._id,
          name: site.siteName,
          location: site.location,
          totalExpense: 0, // Will be calculated from expenses
          totalIncome: site.estimatedBudget || 0,
          profit: (site.estimatedBudget || 0),
          status: (site.estimatedBudget || 0) >= 0 ? 'profit' : 'loss',
          lastUpdated: new Date(site.updatedAt || site.createdAt).toLocaleDateString('en-IN'),
          workTypes: {
            jcb: 0,
            diesel: 0,
            labor: 0,
            material: 0
          }
        }));
        
        setSites(transformedSites);
        
        const totalExp = transformedSites.reduce((sum, site) => sum + site.totalExpense, 0);
        const totalInc = transformedSites.reduce((sum, site) => sum + site.totalIncome, 0);
        
        setTotalExpense(totalExp);
        setTotalProfit(totalInc - totalExp);
      }
    } catch (error) {
      console.error('Error fetching site data:', error);
      // Fallback to empty array
      setSites([]);
    }
    setLoading(false);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const tabs = [
    {
      id: 'dashboard',
      label: t('developerDashboard'),
      icon: <BarChart3 size={18} />,
      description: t('siteOperationDesc')
    },
    {
      id: 'sites',
      label: t('allDevelopmentSites'),
      icon: <MapPin size={18} />,
      description: t('siteOperationDesc')
    },
    {
      id: 'expenses',
      label: t('expenseTracker'),
      icon: <DollarSign size={18} />,
      description: t('expenseTracker')
    },
    {
      id: 'charts',
      label: t('profitLossCharts'),
      icon: <PieChart size={18} />,
      description: t('profitLossCharts')
    },
    {
      id: 'reports',
      label: t('workTypeReports'),
      icon: <Truck size={18} />,
      description: t('workTypeReports')
    }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DeveloperDashboard sites={sites} />;
      case 'sites':
        return (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">📍 {t('allDevelopmentSites')}</h2>
            {sites.length === 0 ? (
              <div className="text-center py-12">
                <MapPin size={48} className="mx-auto text-gray-400 mb-3" />
                <p className="text-gray-500 text-lg">{t('noSitesAdded')}</p>
                <p className="text-gray-400">{t('goToConstructionMsg')}</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Site Name</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Location</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Estimated Budget</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Updated</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {sites.map((site) => (
                      <tr key={site.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{site.name}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{site.location || '-'}</td>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900">{formatCurrency(site.totalIncome)}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{site.lastUpdated}</td>
                        <td className="px-6 py-4 text-sm">
                          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                            Active
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      case 'expenses':
        return <ExpenseTracker onDataUpdate={fetchSiteData} />;
      case 'charts':
        return <SiteProfitChart sites={sites} />;
      case 'reports':
        return <WorkTypeReports sites={sites} />;
      default:
        return <DeveloperDashboard sites={sites} />;
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center">
              <Settings className="mr-3 text-blue-600" size={32} />
              Development Site Control
            </h1>
            <p className="text-gray-600 mt-1">Site Operation Management - Track all development expenses and profits</p>
          </div>
          
          {/* Quick Stats */}
          <div className="flex space-x-4">
            <div className="bg-white rounded-lg shadow-md p-4 min-w-[120px]">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-full">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                </div>
                <div className="ml-3">
                  <p className="text-sm text-gray-600">Total Profit</p>
                  <p className="font-bold text-green-600">{formatCurrency(totalProfit)}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow-md p-4 min-w-[120px]">
              <div className="flex items-center">
                <div className="p-2 bg-red-100 rounded-full">
                  <DollarSign className="h-5 w-5 text-red-600" />
                </div>
                <div className="ml-3">
                  <p className="text-sm text-gray-600">Total Expense</p>
                  <p className="font-bold text-red-600">{formatCurrency(totalExpense)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="mb-8">
        <div className="flex space-x-2 bg-white p-2 rounded-lg shadow-sm">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'
              }`}
            >
              {tab.icon}
              <div className="text-left">
                <div className="font-medium">{tab.label}</div>
                <div className="text-xs opacity-75">{tab.description}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Sites Overview Cards */}
      {activeTab === 'dashboard' && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Sites Overview - Instant Profit/Loss</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sites.map((site) => (
              <div
                key={site.id}
                className={`bg-white rounded-lg shadow-lg p-6 border-l-4 ${
                  site.status === 'profit' 
                    ? 'border-green-500 hover:border-green-600' 
                    : 'border-red-500 hover:border-red-600'
                } hover:shadow-xl transition-all duration-200`}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-800">{site.name}</h3>
                  <div className={`p-2 rounded-full ${
                    site.status === 'profit' ? 'bg-green-100' : 'bg-red-100'
                  }`}>
                    {site.status === 'profit' ? (
                      <TrendingUp className="h-4 w-4 text-green-600" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-600" />
                    )}
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Income:</span>
                    <span className="font-medium text-green-600">{formatCurrency(site.totalIncome)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Expense:</span>
                    <span className="font-medium text-red-600">{formatCurrency(site.totalExpense)}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span className="font-semibold text-gray-700">Net Profit/Loss:</span>
                    <span className={`font-bold ${
                      site.profit >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {formatCurrency(site.profit)}
                    </span>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t">
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center">
                      <Calendar size={14} className="mr-1" />
                      <span>Updated: {new Date(site.lastUpdated).toLocaleDateString()}</span>
                    </div>
                    <button className="flex items-center text-blue-600 hover:text-blue-800">
                      <Eye size={14} className="mr-1" />
                      <span>Details</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="bg-white rounded-lg shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          renderTabContent()
        )}
      </div>
    </div>
  );
};

export default DevelopmentSiteControl;