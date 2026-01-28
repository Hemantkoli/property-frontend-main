import React, { useState } from 'react';
import { 
  BarChart3, 
  PieChart as PieChartIcon, 
  TrendingUp, 
  TrendingDown, 
  Eye, 
  Calendar,
  Filter,
  Download
} from 'lucide-react';

const SiteProfitChart = ({ sites }) => {
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedMetric, setSelectedMetric] = useState('profit');

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Simple bar chart component
  const BarChart = ({ data, title, color }) => {
    const maxValue = Math.max(...data.map(d => Math.abs(d.value)));
    
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
          <BarChart3 className="mr-2 text-blue-600" size={20} />
          {title}
        </h3>
        <div className="space-y-3">
          {data.map((item, index) => (
            <div key={index} className="flex items-center">
              <div className="w-24 text-sm text-gray-600 truncate">{item.label}</div>
              <div className="flex-1 mx-4">
                <div className="h-6 bg-gray-200 rounded-full relative">
                  <div 
                    className={`h-full rounded-full ${color}`}
                    style={{ 
                      width: `${(Math.abs(item.value) / maxValue) * 100}%` 
                    }}
                  ></div>
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-medium text-gray-700">
                    {formatCurrency(item.value)}
                  </span>
                </div>
              </div>
              <div className="w-16 text-right">
                {item.value >= 0 ? (
                  <TrendingUp className="h-4 w-4 text-green-600 ml-auto" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-600 ml-auto" />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Simple pie chart component
  const CustomPieChart = ({ data = [], title }) => {
    const safeData = Array.isArray(data) ? data : [];
    const total = safeData.reduce((sum, item) => sum + Math.abs(item.value || 0), 0);
    let cumulativePercentage = 0;

    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
          <PieChartIcon className="mr-2 text-purple-600" size={20} />
          {title}
        </h3>
        <div className="flex flex-col lg:flex-row items-center">
          <div className="relative w-48 h-48 mb-4 lg:mb-0 lg:mr-6">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              {safeData.map((item, index) => {
                const percentage = total === 0 ? 0 : (Math.abs(item.value || 0) / total) * 100;
                const strokeDasharray = `${percentage} ${100 - percentage}`;
                const strokeDashoffset = -cumulativePercentage;
                const color = [
                  'stroke-blue-500',
                  'stroke-green-500', 
                  'stroke-yellow-500',
                  'stroke-red-500',
                  'stroke-purple-500'
                ][index % 5];
                
                cumulativePercentage += percentage;
                
                return (
                  <circle
                    key={index}
                    cx="50"
                    cy="50"
                    r="15.915"
                    fill="transparent"
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                    className={color}
                    style={{
                      strokeDashoffset: `${strokeDashoffset}%`
                    }}
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-lg font-bold text-gray-800">{formatCurrency(total)}</div>
                <div className="text-sm text-gray-600">Total</div>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            {safeData.map((item, index) => {
              const percentage = total === 0 ? '0.0' : ((Math.abs(item.value || 0) / total) * 100).toFixed(1);
              const colors = [
                'bg-blue-500',
                'bg-green-500',
                'bg-yellow-500', 
                'bg-red-500',
                'bg-purple-500'
              ];
              return (
                <div key={index} className="flex items-center">
                  <div className={`w-3 h-3 rounded-full ${colors[index % 5]} mr-3`}></div>
                  <span className="text-sm text-gray-700 mr-2">{item.label}</span>
                  <span className="text-sm font-medium text-gray-800">
                    {percentage}% ({formatCurrency(item.value)})
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const getProfitData = () => {
    return sites.map(site => ({
      label: site.name,
      value: site.profit
    })).sort((a, b) => b.value - a.value);
  };

  const getIncomeData = () => {
    return sites.map(site => ({
      label: site.name,
      value: site.totalIncome
    })).sort((a, b) => b.value - a.value);
  };

  const getExpenseData = () => {
    return sites.map(site => ({
      label: site.name,
      value: site.totalExpense
    })).sort((a, b) => b.value - a.value);
  };

  const getWorkTypeData = () => {
    const workTypes = ['jcb', 'diesel', 'labor', 'material'];
    const workTypeLabels = {
      jcb: 'JCB Bills',
      diesel: 'Diesel & Tractor',
      labor: 'Labor Salary',
      material: 'Material & Transport'
    };

    return workTypes.map(type => ({
      label: workTypeLabels[type],
      value: sites.reduce((sum, site) => sum + (site.workTypes[type] || 0), 0)
    }));
  };

  return (
    <div className="p-6">
      {/* Header with Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">📈 Site Profit Analysis</h2>
          <p className="text-gray-600">Visual analysis of profit, income, and expense distribution</p>
        </div>
      </div>

      {sites.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <BarChart3 size={48} className="mx-auto text-gray-400 mb-3" />
          <p className="text-gray-500 text-lg">No sites added yet.</p>
          <p className="text-gray-400">Add sites in Construction Management → Reports & Analytics → Sites Management</p>
        </div>
      ) : (
        <>
        <div className="flex flex-wrap gap-3 mb-8">
          <select 
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
          </select>
          <select
            value={selectedMetric}
            onChange={(e) => setSelectedMetric(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="profit">Profit/Loss</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <Download className="mr-2" size={16} />
            Export
          </button>
        </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-8">
        {/* Site-wise Profit/Loss Chart */}
        <BarChart 
          data={getProfitData()}
          title="Site-wise Profit/Loss Comparison"
          color="bg-gradient-to-r from-green-400 to-blue-500"
        />

        {/* Work Type Expense Distribution */}
        <CustomPieChart 
          data={getWorkTypeData()}
          title="Expense Distribution by Work Type"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-8">
        {/* Income Distribution */}
        <BarChart 
          data={getIncomeData()}
          title="Site-wise Income Comparison"
          color="bg-gradient-to-r from-green-400 to-green-600"
        />

        {/* Expense Distribution */}
        <BarChart 
          data={getExpenseData()}
          title="Site-wise Expense Comparison" 
          color="bg-gradient-to-r from-red-400 to-red-600"
        />
      </div>

      {/* Performance Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-green-800">Most Profitable Site</h3>
              <p className="text-lg font-bold text-green-900">
                {getProfitData()[0]?.label}
              </p>
              <p className="text-green-700">{formatCurrency(getProfitData()[0]?.value || 0)}</p>
            </div>
            <TrendingUp className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-red-50 to-red-100 border border-red-200 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-red-800">Highest Loss Site</h3>
              <p className="text-lg font-bold text-red-900">
                {getProfitData().reverse()[0]?.label}
              </p>
              <p className="text-red-700">{formatCurrency(getProfitData().reverse()[0]?.value || 0)}</p>
            </div>
            <TrendingDown className="h-8 w-8 text-red-600" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-blue-800">Highest Expense Category</h3>
              <p className="text-lg font-bold text-blue-900">
                {getWorkTypeData().sort((a, b) => b.value - a.value)[0]?.label}
              </p>
              <p className="text-blue-700">
                {formatCurrency(getWorkTypeData().sort((a, b) => b.value - a.value)[0]?.value || 0)}
              </p>
            </div>
            <BarChart3 className="h-8 w-8 text-blue-600" />
          </div>
        </div>
      </div>

      {/* Detailed Metrics Table */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-800">Detailed Profit Analysis</h3>
          <button className="flex items-center text-blue-600 hover:text-blue-800">
            <Eye className="mr-1" size={16} />
            View Details
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Site</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Income</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Expense</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Net Profit</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Margin %</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ROI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {sites.map((site, index) => {
                const profitMargin = site.totalIncome > 0 ? ((site.profit / site.totalIncome) * 100) : 0;
                const roi = site.totalExpense > 0 ? ((site.profit / site.totalExpense) * 100) : 0;
                
                return (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                      {site.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-green-600 font-bold">
                      {formatCurrency(site.totalIncome)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-red-600 font-bold">
                      {formatCurrency(site.totalExpense)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-bold">
                      <span className={site.profit >= 0 ? 'text-green-600' : 'text-red-600'}>
                        {formatCurrency(site.profit)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`font-medium ${profitMargin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {profitMargin.toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`font-medium ${roi >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {roi.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
        </>
      )}
    </div>
  );
};

export default SiteProfitChart;