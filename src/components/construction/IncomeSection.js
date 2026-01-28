import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  TrendingUp, 
  TrendingDown,
  DollarSign,
  Calculator,
  BarChart3,
  PieChart,
  Target,
  Edit,
  Trash2,
  X
} from 'lucide-react';

const IncomeSection = () => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [incomeData, setIncomeData] = useState([]);
  const [expenseData, setExpenseData] = useState([]);
  const [profitLoss, setProfitLoss] = useState({ totalIncome: 0, totalExpense: 0, netProfit: 0 });
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchIncomeData();
    fetchExpenseData();
  }, []);

  useEffect(() => {
    // Safeguard: ensure incomeData and expenseData are arrays
    const safeIncome = Array.isArray(incomeData) ? incomeData : [];
    const safeExpense = Array.isArray(expenseData) ? expenseData : [];
    
    const totalIncome = safeIncome.reduce((sum, item) => sum + (item.amount || 0), 0);
    const totalExpense = safeExpense.reduce((sum, item) => sum + (item.amount || item.totalAmount || 0), 0);
    const netProfit = totalIncome - totalExpense;
    
    setProfitLoss({ totalIncome, totalExpense, netProfit });
  }, [incomeData, expenseData]);

  const fetchIncomeData = async () => {
    try {
      const response = await fetch('https://property-backend-new.onrender.com/api/construction/income', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        // Backend now returns plain array, not { success, income, pagination }
        setIncomeData(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching income data:', error);
      setIncomeData([]);
    }
  };

  const fetchExpenseData = async () => {
    try {
      const response = await fetch('https://property-backend-new.onrender.com/api/construction/expenses', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        // Backend returns { success, expenses, pagination } for expenses
        const expenses = data.expenses || data;
        setExpenseData(Array.isArray(expenses) ? expenses : []);
      }
    } catch (error) {
      console.error('Error fetching expense data:', error);
      setExpenseData([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('https://property-backend-new.onrender.com/api/construction/income', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          projectName: formData.projectName,
          customerName: formData.customerName,
          amount: formData.amount,
          paymentStatus: formData.paymentStatus || 'Pending',
          date: formData.date,
          description: formData.description || '',
          site: formData.site || 'Main Site',
          createdAt: new Date()
        })
      });

      if (response.ok) {
        setShowAddModal(false);
        setFormData({});
        fetchIncomeData();
      } else {
        const errorData = await response.json();
        console.error('Server error:', errorData);
        alert(`Error: ${errorData.error || 'Failed to add income'}`);
      }
    } catch (error) {
      console.error('Error adding income:', error);
      alert('Error adding income. Please try again.');
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getExpenseByCategory = () => {
    const categories = {};
    const safeExpenseData = Array.isArray(expenseData) ? expenseData : [];
    safeExpenseData.forEach(expense => {
      const category = expense.category || 'other';
      categories[category] = (categories[category] || 0) + (expense.amount || expense.totalAmount || 0);
    });
    return categories;
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">💰 Income & Profit Management</h2>
        <p className="text-gray-600">Track project income and analyze profit margins</p>
      </div>

      {/* Profit/Loss Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-green-100 text-sm font-medium">Total Income</h3>
              <p className="text-2xl font-bold">{formatCurrency(profitLoss.totalIncome)}</p>
            </div>
            <TrendingUp size={32} className="text-green-200" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-red-500 to-red-600 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-red-100 text-sm font-medium">Total Expenses</h3>
              <p className="text-2xl font-bold">{formatCurrency(profitLoss.totalExpense)}</p>
            </div>
            <TrendingDown size={32} className="text-red-200" />
          </div>
        </div>
        
        <div className={`bg-gradient-to-br ${profitLoss.netProfit >= 0 ? 'from-blue-500 to-blue-600' : 'from-orange-500 to-orange-600'} text-white p-6 rounded-lg shadow-lg`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-blue-100 text-sm font-medium">Net Profit/Loss</h3>
              <p className="text-2xl font-bold">{formatCurrency(profitLoss.netProfit)}</p>
            </div>
            <Target size={32} className="text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-purple-100 text-sm font-medium">Profit Margin</h3>
              <p className="text-2xl font-bold">
                {profitLoss.totalIncome > 0 ? ((profitLoss.netProfit / profitLoss.totalIncome) * 100).toFixed(1) : 0}%
              </p>
            </div>
            <Calculator size={32} className="text-purple-200" />
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Cost vs Sale Chart */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Cost vs Sale Analysis</h3>
            <BarChart3 className="text-gray-400" size={24} />
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Cost</span>
              <div className="flex items-center space-x-2">
                <div className="w-32 bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-red-500 h-3 rounded-full" 
                    style={{ width: `${profitLoss.totalExpense > 0 ? (profitLoss.totalExpense / Math.max(profitLoss.totalIncome, profitLoss.totalExpense)) * 100 : 0}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium">{formatCurrency(profitLoss.totalExpense)}</span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Sale</span>
              <div className="flex items-center space-x-2">
                <div className="w-32 bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-green-500 h-3 rounded-full" 
                    style={{ width: `${profitLoss.totalIncome > 0 ? (profitLoss.totalIncome / Math.max(profitLoss.totalIncome, profitLoss.totalExpense)) * 100 : 0}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium">{formatCurrency(profitLoss.totalIncome)}</span>
              </div>
            </div>
            <div className="pt-2 border-t">
              <div className="flex justify-between items-center">
                <span className="font-medium text-gray-700">Profit/Loss</span>
                <span className={`font-bold ${profitLoss.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(profitLoss.netProfit)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Expense Breakdown */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Expense Breakdown</h3>
            <PieChart className="text-gray-400" size={24} />
          </div>
          <div className="space-y-3">
            {Object.entries(getExpenseByCategory()).map(([category, amount]) => (
              <div key={category} className="flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="text-gray-600 capitalize">{category}</span>
                </div>
                <span className="font-medium">{formatCurrency(amount)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-semibold text-gray-800">Project Sales & Income</h3>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition-all duration-200"
        >
          <Plus size={20} />
          <span>Add Income</span>
        </button>
      </div>

      {/* Income List */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="p-4 bg-gray-50 border-b">
          <h3 className="font-semibold text-gray-800">Income Records</h3>
        </div>
        <div className="p-4">
          {incomeData.length > 0 ? (
            <div className="space-y-4">
              {incomeData.map((income, index) => (
                <div key={index} className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold text-gray-800">{income.projectName}</h4>
                      <p className="text-gray-600 text-sm">{income.description}</p>
                      <div className="flex items-center space-x-4 mt-2">
                        <span className="text-sm text-gray-500">Customer: {income.customerName}</span>
                        <span className="text-sm text-gray-500">Date: {new Date(income.date).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-green-600">{formatCurrency(income.amount)}</p>
                      <div className="flex space-x-2 mt-2">
                        <button className="p-2 text-blue-600 hover:bg-blue-50 rounded">
                          <Edit size={16} />
                        </button>
                        <button className="p-2 text-red-600 hover:bg-red-50 rounded">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <DollarSign size={48} className="text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">No income records yet</p>
              <button
                onClick={() => setShowAddModal(true)}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Add First Income Record
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Add Income Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl transform transition-all duration-300 animate-slideUp">
            {/* Modal Header */}
            <div className="relative p-6 bg-gradient-to-r from-green-500 to-blue-600 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                    <DollarSign size={28} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold">💰 Add Project Income</h3>
                    <p className="text-green-100 text-sm mt-1">Record new project sale or income</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                  aria-label="Close modal"
                >
                  <X size={24} className="text-white" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Project Name */}
                <div className="md:col-span-2">
                  <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                    <span className="text-red-500 mr-1">*</span>
                    🏗️ Project Name
                  </label>
                  <input
                    type="text"
                    value={formData.projectName || ''}
                    onChange={(e) => setFormData({...formData, projectName: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-3 focus:ring-green-300 focus:border-green-500 transition-all duration-200 bg-gray-50 hover:bg-white shadow-sm"
                    placeholder="e.g., Residential Complex A-Wing"
                    required
                  />
                </div>

                {/* Customer Name */}
                <div>
                  <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                    <span className="text-red-500 mr-1">*</span>
                    👤 Customer Name
                  </label>
                  <input
                    type="text"
                    value={formData.customerName || ''}
                    onChange={(e) => setFormData({...formData, customerName: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-3 focus:ring-green-300 focus:border-green-500 transition-all duration-200 bg-gray-50 hover:bg-white shadow-sm"
                    placeholder="Customer full name"
                    required
                  />
                </div>

                {/* Sale Amount */}
                <div>
                  <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                    <span className="text-red-500 mr-1">*</span>
                    💵 Sale Amount (₹)
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">₹</span>
                    <input
                      type="number"
                      value={formData.amount || ''}
                      onChange={(e) => setFormData({...formData, amount: parseFloat(e.target.value) || 0})}
                      className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-3 focus:ring-green-300 focus:border-green-500 transition-all duration-200 bg-gray-50 hover:bg-white shadow-sm"
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>
                  {formData.amount > 0 && (
                    <p className="mt-2 text-sm text-green-600 font-medium">
                      💰 Amount in words: ₹{new Intl.NumberFormat('en-IN').format(formData.amount)}
                    </p>
                  )}
                </div>

                {/* Payment Status */}
                <div>
                  <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                    💳 Payment Status
                  </label>
                  <select
                    value={formData.paymentStatus || 'Pending'}
                    onChange={(e) => setFormData({...formData, paymentStatus: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-3 focus:ring-green-300 focus:border-green-500 transition-all duration-200 bg-gray-50 hover:bg-white shadow-sm appearance-none cursor-pointer"
                  >
                    <option value="Pending">🟡 Pending</option>
                    <option value="Received">🟢 Received</option>
                    <option value="Partial">🟠 Partial</option>
                  </select>
                </div>

                {/* Date */}
                <div>
                  <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                    <span className="text-red-500 mr-1">*</span>
                    📅 Transaction Date
                  </label>
                  <input
                    type="date"
                    value={formData.date || ''}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-3 focus:ring-green-300 focus:border-green-500 transition-all duration-200 bg-gray-50 hover:bg-white shadow-sm"
                    required
                  />
                </div>

                {/* Description */}
                <div className="md:col-span-2">
                  <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                    📝 Project Description
                  </label>
                  <textarea
                    value={formData.description || ''}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-3 focus:ring-green-300 focus:border-green-500 transition-all duration-200 bg-gray-50 hover:bg-white shadow-sm resize-none"
                    placeholder="Enter project details, work description, or any additional notes..."
                    rows="4"
                  />
                </div>
              </div>

              {/* Summary Card */}
              {formData.amount > 0 && (
                <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-200 rounded-xl">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                    <Calculator size={16} className="mr-2" />
                    Income Summary
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-600">Project</p>
                      <p className="font-semibold text-gray-800">{formData.projectName || 'Not specified'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">Customer</p>
                      <p className="font-semibold text-gray-800">{formData.customerName || 'Not specified'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">Amount</p>
                      <p className="font-bold text-green-600 text-lg">₹{new Intl.NumberFormat('en-IN').format(formData.amount)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">Status</p>
                      <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                        formData.paymentStatus === 'Received' ? 'bg-green-100 text-green-800' :
                        formData.paymentStatus === 'Partial' ? 'bg-orange-100 text-orange-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {formData.paymentStatus || 'Pending'}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex space-x-4 mt-8">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setFormData({});
                  }}
                  className="flex-1 px-6 py-3.5 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 font-semibold shadow-sm"
                >
                  ❌ Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3.5 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-xl hover:shadow-xl transform hover:scale-105 transition-all duration-200 font-semibold flex items-center justify-center space-x-2"
                >
                  <Plus size={20} />
                  <span>💾 Save Income</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default IncomeSection;