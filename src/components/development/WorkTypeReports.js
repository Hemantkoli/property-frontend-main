import React, { useState } from 'react';
import { 
  FileBarChart, 
  Truck, 
  Fuel, 
  Users, 
  Package, 
  Calendar,
  Filter,
  Download,
  TrendingUp,
  TrendingDown,
  DollarSign,
  MapPin
} from 'lucide-react';

const WorkTypeReports = ({ sites }) => {
  const [selectedWorkType, setSelectedWorkType] = useState('all');
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [sortBy, setSortBy] = useState('amount');

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const workTypeConfig = {
    jcb: {
      label: 'JCB Bills',
      icon: Truck,
      color: 'orange',
      description: 'Excavation, leveling, road construction'
    },
    diesel: {
      label: 'Diesel & Tractor',
      icon: Fuel,
      color: 'yellow', 
      description: 'Fuel costs, tractor operations'
    },
    labor: {
      label: 'Labor Salary',
      icon: Users,
      color: 'green',
      description: 'Worker wages, overtime, bonuses'
    },
    material: {
      label: 'Material & Transport',
      icon: Package,
      color: 'blue',
      description: 'Construction materials, transportation'
    }
  };

  const getWorkTypeTotal = (workType) => {
    return sites.reduce((sum, site) => sum + (site.workTypes[workType] || 0), 0);
  };

  const getWorkTypeData = () => {
    const workTypes = Object.keys(workTypeConfig);
    return workTypes.map(type => ({
      type,
      ...workTypeConfig[type],
      total: getWorkTypeTotal(type),
      percentage: (getWorkTypeTotal(type) / getTotalExpense()) * 100,
      sites: sites.map(site => ({
        name: site.name,
        amount: site.workTypes[type] || 0,
        percentage: site.totalExpense > 0 ? ((site.workTypes[type] || 0) / site.totalExpense) * 100 : 0
      })).filter(s => s.amount > 0).sort((a, b) => b.amount - a.amount)
    })).sort((a, b) => b.total - a.total);
  };

  const getTotalExpense = () => {
    return sites.reduce((sum, site) => sum + site.totalExpense, 0);
  };

  const getSiteWorkTypeBreakdown = () => {
    return sites.map(site => ({
      ...site,
      workTypeBreakdown: Object.keys(workTypeConfig).map(type => ({
        type,
        label: workTypeConfig[type].label,
        amount: site.workTypes[type] || 0,
        percentage: site.totalExpense > 0 ? ((site.workTypes[type] || 0) / site.totalExpense) * 100 : 0
      }))
    }));
  };

  const getColorClasses = (color) => {
    const colorMap = {
      orange: {
        bg: 'bg-orange-50',
        border: 'border-orange-200',
        text: 'text-orange-800',
        accent: 'text-orange-600',
        gradient: 'from-orange-500 to-orange-600'
      },
      yellow: {
        bg: 'bg-yellow-50', 
        border: 'border-yellow-200',
        text: 'text-yellow-800',
        accent: 'text-yellow-600',
        gradient: 'from-yellow-500 to-yellow-600'
      },
      green: {
        bg: 'bg-green-50',
        border: 'border-green-200', 
        text: 'text-green-800',
        accent: 'text-green-600',
        gradient: 'from-green-500 to-green-600'
      },
      blue: {
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        text: 'text-blue-800', 
        accent: 'text-blue-600',
        gradient: 'from-blue-500 to-blue-600'
      }
    };
    return colorMap[color];
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">📊 Work Type Expense Reports</h2>
          <p className="text-gray-600">Category-wise analysis of JCB, Diesel, Labor, and Material expenses</p>
        </div>
      </div>

      {sites.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <FileBarChart size={48} className="mx-auto text-gray-400 mb-3" />
          <p className="text-gray-500 text-lg">No sites added yet.</p>
          <p className="text-gray-400">Add sites in Construction Management → Reports & Analytics → Sites Management</p>
        </div>
      ) : (
        <>
        <div className="flex flex-wrap gap-3 mb-8">
          <select 
            value={selectedWorkType}
            onChange={(e) => setSelectedWorkType(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Categories</option>
            {Object.entries(workTypeConfig).map(([key, config]) => (
              <option key={key} value={key}>{config.label}</option>
            ))}
          </select>
          <select 
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
          </select>
          <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <Download className="mr-2" size={16} />
            Export Report
          </button>
        </div>

      {/* Work Type Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {getWorkTypeData().map((workType) => {
          const colors = getColorClasses(workType.color);
          const IconComponent = workType.icon;
          
          return (
            <div key={workType.type} className={`${colors.bg} border ${colors.border} rounded-lg p-6`}>
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 bg-gradient-to-br ${colors.gradient} text-white rounded-lg`}>
                  <IconComponent size={24} />
                </div>
                <div className="text-right">
                  <p className={`text-sm ${colors.text}`}>Total Spent</p>
                  <p className={`text-xl font-bold ${colors.accent}`}>
                    {formatCurrency(workType.total)}
                  </p>
                </div>
              </div>
              <h3 className={`font-semibold ${colors.text} mb-1`}>{workType.label}</h3>
              <p className={`text-sm ${colors.text} opacity-75 mb-2`}>{workType.description}</p>
              <div className="flex items-center justify-between">
                <span className={`text-sm ${colors.accent} font-medium`}>
                  {workType.percentage.toFixed(1)}% of total
                </span>
                <span className={`text-sm ${colors.text}`}>
                  {workType.sites.length} sites
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detailed Work Type Breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-8">
        {getWorkTypeData().map((workType) => {
          const colors = getColorClasses(workType.color);
          const IconComponent = workType.icon;
          
          return (
            <div key={workType.type} className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className={`${colors.bg} px-6 py-4 border-b ${colors.border}`}>
                <h3 className={`text-lg font-semibold ${colors.text} flex items-center`}>
                  <IconComponent className="mr-2" size={20} />
                  {workType.label} Breakdown
                </h3>
              </div>
              <div className="p-6">
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-gray-600">Total Amount</span>
                    <span className={`font-bold ${colors.accent}`}>
                      {formatCurrency(workType.total)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`bg-gradient-to-r ${colors.gradient} h-2 rounded-full`}
                      style={{ width: `${workType.percentage}%` }}
                    ></div>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {workType.percentage.toFixed(1)}% of total expenses
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-medium text-gray-800 mb-3">Site-wise Distribution:</h4>
                  {workType.sites.slice(0, 5).map((site, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center">
                        <MapPin className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-sm text-gray-700">{site.name}</span>
                      </div>
                      <div className="text-right">
                        <div className={`font-medium ${colors.accent}`}>
                          {formatCurrency(site.amount)}
                        </div>
                        <div className="text-xs text-gray-500">
                          {site.percentage.toFixed(1)}%
                        </div>
                      </div>
                    </div>
                  ))}
                  {workType.sites.length > 5 && (
                    <div className="text-sm text-gray-500 text-center pt-2">
                      +{workType.sites.length - 5} more sites
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Comparative Analysis */}
      <div className="bg-white rounded-lg shadow-lg mb-8">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center">
            <FileBarChart className="mr-2 text-purple-600" size={20} />
            Work Type Comparative Analysis
          </h3>
        </div>
        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-600">Work Type</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">Total Amount</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">% of Total</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">Sites Using</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">Avg per Site</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">Highest Site</th>
                </tr>
              </thead>
              <tbody>
                {getWorkTypeData().map((workType) => {
                  const colors = getColorClasses(workType.color);
                  const IconComponent = workType.icon;
                  const avgPerSite = workType.sites.length > 0 ? workType.total / workType.sites.length : 0;
                  const highestSite = workType.sites[0];
                  
                  return (
                    <tr key={workType.type} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <div className="flex items-center">
                          <div className={`p-2 bg-gradient-to-br ${colors.gradient} text-white rounded mr-3`}>
                            <IconComponent size={16} />
                          </div>
                          <span className="font-medium text-gray-800">{workType.label}</span>
                        </div>
                      </td>
                      <td className={`py-4 px-4 font-bold ${colors.accent}`}>
                        {formatCurrency(workType.total)}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center">
                          <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                            <div 
                              className={`bg-gradient-to-r ${colors.gradient} h-2 rounded-full`}
                              style={{ width: `${workType.percentage}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-600">
                            {workType.percentage.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-700">
                        {workType.sites.length} / {sites.length}
                      </td>
                      <td className="py-4 px-4 text-gray-700">
                        {formatCurrency(avgPerSite)}
                      </td>
                      <td className="py-4 px-4">
                        {highestSite ? (
                          <div>
                            <div className="font-medium text-gray-800">{highestSite.name}</div>
                            <div className="text-sm text-gray-600">
                              {formatCurrency(highestSite.amount)}
                            </div>
                          </div>
                        ) : (
                          <span className="text-gray-400">N/A</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Site-wise Work Type Distribution */}
      <div className="bg-white rounded-lg shadow-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">Site-wise Work Type Distribution</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {getSiteWorkTypeBreakdown().map((site, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-800 mb-3 flex items-center">
                  <MapPin className="mr-2 text-gray-500" size={16} />
                  {site.name}
                </h4>
                <div className="space-y-2">
                  {site.workTypeBreakdown.filter(wt => wt.amount > 0).map((workType, wtIndex) => {
                    const config = workTypeConfig[workType.type];
                    const colors = getColorClasses(config.color);
                    
                    return (
                      <div key={wtIndex} className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className={`w-3 h-3 bg-gradient-to-r ${colors.gradient} rounded-full mr-2`}></div>
                          <span className="text-sm text-gray-700">{workType.label}</span>
                        </div>
                        <div className="text-right">
                          <div className={`text-sm font-medium ${colors.accent}`}>
                            {formatCurrency(workType.amount)}
                          </div>
                          <div className="text-xs text-gray-500">
                            {workType.percentage.toFixed(1)}%
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
};

export default WorkTypeReports;