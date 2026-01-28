import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  MapPin, 
  Calendar, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Eye,
  BarChart3
} from 'lucide-react';

const DeveloperDashboard = ({ sites }) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getTotalStats = () => {
    const totalIncome = sites.reduce((sum, site) => sum + site.totalIncome, 0);
    const totalExpense = sites.reduce((sum, site) => sum + site.totalExpense, 0);
    const totalProfit = totalIncome - totalExpense;
    const profitableSites = sites.filter(site => site.profit > 0).length;
    const lossSites = sites.filter(site => site.profit < 0).length;
    
    return {
      totalIncome,
      totalExpense,
      totalProfit,
      profitableSites,
      lossSites,
      averageProfit: totalProfit / sites.length
    };
  };

  const stats = getTotalStats();

  const getWorkTypeTotal = (workType) => {
    return sites.reduce((sum, site) => sum + (site.workTypes[workType] || 0), 0);
  };

  return (
    <div className="p-6">
      {/* Dashboard Header */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">📊 Developer Summary Dashboard</h2>
        <p className="text-gray-600">Instant overview of all sites - profit, loss, and performance metrics</p>
      </div>

      {/* Key Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-green-100 text-sm font-medium">Total Profit</h3>
              <p className="text-2xl font-bold">{formatCurrency(stats.totalProfit)}</p>
            </div>
            <TrendingUp size={32} className="text-green-200" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-blue-100 text-sm font-medium">Total Income</h3>
              <p className="text-2xl font-bold">{formatCurrency(stats.totalIncome)}</p>
            </div>
            <DollarSign size={32} className="text-blue-200" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-red-500 to-red-600 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-red-100 text-sm font-medium">Total Expense</h3>
              <p className="text-2xl font-bold">{formatCurrency(stats.totalExpense)}</p>
            </div>
            <TrendingDown size={32} className="text-red-200" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-emerald-100 text-sm font-medium">Profitable Sites</h3>
              <p className="text-2xl font-bold">{stats.profitableSites}</p>
            </div>
            <CheckCircle size={32} className="text-emerald-200" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-orange-100 text-sm font-medium">Loss Sites</h3>
              <p className="text-2xl font-bold">{stats.lossSites}</p>
            </div>
            <XCircle size={32} className="text-orange-200" />
          </div>
        </div>
      </div>

      {/* Work Type Expense Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <BarChart3 className="mr-2 text-blue-600" size={20} />
            Work Type Expense Breakdown
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-orange-500 rounded-full mr-3"></div>
                <span className="font-medium text-gray-700">JCB Bills</span>
              </div>
              <span className="font-bold text-orange-600">{formatCurrency(getWorkTypeTotal('jcb'))}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-yellow-500 rounded-full mr-3"></div>
                <span className="font-medium text-gray-700">Diesel & Tractor</span>
              </div>
              <span className="font-bold text-yellow-600">{formatCurrency(getWorkTypeTotal('diesel'))}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                <span className="font-medium text-gray-700">Labor Salary</span>
              </div>
              <span className="font-bold text-green-600">{formatCurrency(getWorkTypeTotal('labor'))}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                <span className="font-medium text-gray-700">Material & Transport</span>
              </div>
              <span className="font-bold text-blue-600">{formatCurrency(getWorkTypeTotal('material'))}</span>
            </div>
          </div>
        </div>

        {/* Performance Alerts */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <AlertTriangle className="mr-2 text-amber-600" size={20} />
            Performance Alerts
          </h3>
          <div className="space-y-3">
            {sites.filter(site => site.profit < 0).map((site) => (
              <div key={site.id} className="flex items-center p-3 bg-red-50 border border-red-200 rounded-lg">
                <XCircle className="h-5 w-5 text-red-500 mr-3" />
                <div className="flex-1">
                  <p className="font-medium text-red-800">{site.name}</p>
                  <p className="text-sm text-red-600">Loss: {formatCurrency(Math.abs(site.profit))}</p>
                </div>
                <button className="text-red-600 hover:text-red-800">
                  <Eye size={16} />
                </button>
              </div>
            ))}
            {sites.filter(site => site.profit > 0 && site.profit < 200000).map((site) => (
              <div key={site.id} className="flex items-center p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-yellow-500 mr-3" />
                <div className="flex-1">
                  <p className="font-medium text-yellow-800">{site.name}</p>
                  <p className="text-sm text-yellow-600">Low profit margin</p>
                </div>
                <button className="text-yellow-600 hover:text-yellow-800">
                  <Eye size={16} />
                </button>
              </div>
            ))}
            {sites.filter(site => site.profit >= 200000).map((site) => (
              <div key={site.id} className="flex items-center p-3 bg-green-50 border border-green-200 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                <div className="flex-1">
                  <p className="font-medium text-green-800">{site.name}</p>
                  <p className="text-sm text-green-600">High performance</p>
                </div>
                <button className="text-green-600 hover:text-green-800">
                  <Eye size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Detailed Sites Table */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">Detailed Site Analysis</h3>
        </div>
        {sites.length === 0 ? (
          <div className="p-12 text-center">
            <MapPin size={48} className="mx-auto text-gray-400 mb-3" />
            <p className="text-gray-500 text-lg">No sites added yet.</p>
            <p className="text-gray-400">Add sites in Construction Management → Reports & Analytics → Sites Management</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Site Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Income</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Expense</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Profit/Loss</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Margin %</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {sites.map((site) => {
                  const profitMargin = site.totalIncome > 0 ? ((site.profit / site.totalIncome) * 100) : 0;
                  return (
                    <tr key={site.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <MapPin className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="font-medium text-gray-900">{site.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-green-600">
                      {formatCurrency(site.totalIncome)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-red-600">
                      {formatCurrency(site.totalExpense)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold">
                      <span className={site.profit >= 0 ? 'text-green-600' : 'text-red-600'}>
                        {formatCurrency(site.profit)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={`font-medium ${profitMargin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {profitMargin.toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        site.status === 'profit' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {site.status === 'profit' ? 'Profitable' : 'Loss'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {new Date(site.lastUpdated).toLocaleDateString()}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeveloperDashboard;