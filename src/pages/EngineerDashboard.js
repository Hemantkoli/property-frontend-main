import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import {
  Building,
  Users,
  TrendingUp,
  Bell,
  Wrench,
  Camera,
  FileText,
  Calendar,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  MapPin,
  HardHat,
  Truck,
  DollarSign
} from 'lucide-react';

const EngineerDashboard = () => {
  const { t } = useLanguage();

  // State for engineer dashboard data
  const [dashboardData, setDashboardData] = useState({
    stats: {
      activeSites: 0,
      totalWorkers: 0,
      materialsUsed: 0,
      pendingTasks: 0
    },
    siteProgress: [],
    recentActivities: [],
    materialRequests: []
  });
  const [loading, setLoading] = useState(true);

  // Load engineer dashboard data from backend
  useEffect(() => {
    loadEngineerDashboardData();
  }, []);

  const loadEngineerDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch construction sites
      const sitesResponse = await fetch('https://property-backend-new.onrender.com/api/construction/sites', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const sitesData = await sitesResponse.json();

      // Fetch development sites
      const devSitesResponse = await fetch('https://property-backend-new.onrender.com/api/development/sites', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const devSitesData = await devSitesResponse.json();

      // Process data
      const sites = sitesData.success ? sitesData.sites || [] : [];
      const devSites = devSitesData.success ? devSitesData.sites || [] : [];
      const allSites = [...sites, ...devSites];

      // Calculate stats
      const activeSites = allSites.filter(site => site.status === 'Active' || site.status === 'On Hold').length;
      const totalWorkers = allSites.reduce((sum, site) => sum + (site.workers || 0), 0);

      // Mock data for demonstration
      setDashboardData({
        stats: {
          activeSites: activeSites,
          totalWorkers: totalWorkers,
          materialsUsed: 0, // Would be calculated from material entries
          pendingTasks: allSites.filter(site => site.status === 'On Hold').length
        },
        siteProgress: allSites.slice(0, 5).map(site => ({
          id: site._id,
          name: site.siteName || site.name,
          progress: site.progress || Math.floor(Math.random() * 100),
          status: site.status,
          lastUpdate: site.updatedAt ? new Date(site.updatedAt).toLocaleDateString('en-IN') : 'N/A',
          workers: site.workers || 0
        })),
        recentActivities: [
          {
            id: 1,
            type: 'material',
            description: 'Cement delivered to Site A',
            time: '2 hours ago',
            status: 'completed'
          },
          {
            id: 2,
            type: 'labour',
            description: 'Labour attendance marked for Site B',
            time: '4 hours ago',
            status: 'completed'
          },
          {
            id: 3,
            type: 'progress',
            description: 'Foundation work completed at Site C',
            time: '1 day ago',
            status: 'completed'
          }
        ],
        materialRequests: [
          {
            id: 1,
            item: 'Steel Rods',
            quantity: '500 kg',
            site: 'Site A',
            status: 'pending',
            urgency: 'high'
          },
          {
            id: 2,
            item: 'Cement',
            quantity: '200 bags',
            site: 'Site B',
            status: 'approved',
            urgency: 'medium'
          }
        ]
      });
    } catch (error) {
      console.error('Error loading engineer dashboard data:', error);
      // Fallback data
      setDashboardData({
        stats: {
          activeSites: 0,
          totalWorkers: 0,
          materialsUsed: 0,
          pendingTasks: 0
        },
        siteProgress: [],
        recentActivities: [],
        materialRequests: []
      });
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const stats = [
    {
      title: t('activeSites') || 'Active Sites',
      value: dashboardData.stats.activeSites.toString(),
      change: '+2',
      changeType: 'positive',
      icon: Building,
      color: 'bg-blue-500'
    },
    {
      title: t('totalWorkers') || 'Total Workers',
      value: dashboardData.stats.totalWorkers.toString(),
      change: '+15',
      changeType: 'positive',
      icon: HardHat,
      color: 'bg-green-500'
    },
    {
      title: t('materialsUsed') || 'Materials Used',
      value: dashboardData.stats.materialsUsed.toString(),
      change: '+8%',
      changeType: 'positive',
      icon: Truck,
      color: 'bg-orange-500'
    },
    {
      title: t('pendingTasks') || 'Pending Tasks',
      value: dashboardData.stats.pendingTasks.toString(),
      change: '-3',
      changeType: 'negative',
      icon: AlertTriangle,
      color: 'bg-red-500'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-lg p-6 text-white">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold mb-2">{t('engineerDashboard') || 'Engineer Dashboard'}</h1>
            <p className="text-green-100">
              {t('engineerWelcome') || 'Manage site progress, materials, and labour efficiently'}
            </p>
            <p className="text-sm text-green-200 mt-1">
              {t('companyAddress')} | {t('gstin')}: 27DNJPK9124G1ZR
            </p>
          </div>
          <button
            onClick={loadEngineerDashboardData}
            className="flex items-center gap-2 px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-colors"
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            {t('refresh') || 'Refresh'}
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
        {/* Site Progress */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">{t('siteProgress') || 'Site Progress'}</h3>
              <Building className="h-5 w-5 text-gray-400" />
            </div>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {dashboardData.siteProgress.map((site) => (
                <div key={site.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">{site.name}</h4>
                      <span className={`px-2 py-1 text-xs font-medium rounded ${
                        site.status === 'Active' ? 'bg-green-100 text-green-800' :
                        site.status === 'On Hold' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {site.status}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${site.progress}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>{site.progress}% Complete</span>
                      <span>{site.workers} workers</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Last updated: {site.lastUpdate}</p>
                  </div>
                </div>
              ))}
              {dashboardData.siteProgress.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  {t('noSites') || 'No active sites found'}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Activities */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">{t('recentActivities') || 'Recent Activities'}</h3>
              <Calendar className="h-5 w-5 text-gray-400" />
            </div>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {dashboardData.recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3">
                  <div className={`p-2 rounded-full ${
                    activity.type === 'material' ? 'bg-blue-100 text-blue-600' :
                    activity.type === 'labour' ? 'bg-green-100 text-green-600' :
                    'bg-purple-100 text-purple-600'
                  }`}>
                    {activity.type === 'material' ? <Truck className="h-4 w-4" /> :
                     activity.type === 'labour' ? <Users className="h-4 w-4" /> :
                     <CheckCircle className="h-4 w-4" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{activity.description}</p>
                    <p className="text-sm text-gray-500">{activity.time}</p>
                  </div>
                  <CheckCircle className="h-5 w-5 text-green-500" />
                </div>
              ))}
              {dashboardData.recentActivities.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  {t('noRecentActivities') || 'No recent activities'}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Material Requests */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">{t('materialRequests') || 'Material Requests'}</h3>
            <Truck className="h-5 w-5 text-gray-400" />
          </div>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dashboardData.materialRequests.map((request) => (
              <div key={request.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-medium text-gray-900">{request.item}</h4>
                  <span className={`px-2 py-1 text-xs font-medium rounded ${
                    request.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    request.status === 'approved' ? 'bg-green-100 text-green-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {request.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-1">Quantity: {request.quantity}</p>
                <p className="text-sm text-gray-600 mb-2">Site: {request.site}</p>
                <div className="flex items-center">
                  <AlertTriangle className={`h-4 w-4 mr-1 ${
                    request.urgency === 'high' ? 'text-red-500' :
                    request.urgency === 'medium' ? 'text-yellow-500' :
                    'text-green-500'
                  }`} />
                  <span className="text-xs text-gray-500 capitalize">{request.urgency} priority</span>
                </div>
              </div>
            ))}
            {dashboardData.materialRequests.length === 0 && (
              <div className="col-span-2 text-center py-8 text-gray-500">
                {t('noMaterialRequests') || 'No material requests'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('quickActions') || 'Quick Actions'}</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="flex flex-col items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
            <Building className="h-8 w-8 text-blue-600 mb-2" />
            <span className="text-sm font-medium text-blue-700">{t('updateProgress') || 'Update Progress'}</span>
          </button>
          <button className="flex flex-col items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
            <Truck className="h-8 w-8 text-green-600 mb-2" />
            <span className="text-sm font-medium text-green-700">{t('addMaterial') || 'Add Material'}</span>
          </button>
          <button className="flex flex-col items-center p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors">
            <Users className="h-8 w-8 text-purple-600 mb-2" />
            <span className="text-sm font-medium text-purple-700">{t('labourEntry') || 'Labour Entry'}</span>
          </button>
          <button className="flex flex-col items-center p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors">
            <Camera className="h-8 w-8 text-orange-600 mb-2" />
            <span className="text-sm font-medium text-orange-700">{t('uploadPhotos') || 'Upload Photos'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default EngineerDashboard;