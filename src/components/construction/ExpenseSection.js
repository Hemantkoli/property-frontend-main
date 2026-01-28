import React, { useState, useEffect, useCallback } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Package, 
  Users, 
  HardHat, 
  Wrench, 
  Truck,
  Edit,
  Trash2,
  Hammer
} from 'lucide-react';

const ExpenseSection = () => {
  const [activeTab, setActiveTab] = useState('material');
  const [showAddModal, setShowAddModal] = useState(false);
  const [expenses, setExpenses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingExpense, setEditingExpense] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState(null);

  // Helper function to perform background login and get JWT token (NO-AUTH mock compatible)
  const performBackgroundLogin = useCallback(async () => {
    try {
      const response = await fetch('https://property-backend-new.onrender.com/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          // Using email/password because mock no-auth endpoint expects these keys
          username: 'admin',
          password: 'admin@123'
        })
      });

      if (!response.ok) throw new Error('Login failed');
      const data = await response.json();

      // Persist token in multiple keys so any legacy lookup works
      if (data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('jwt', data.token);
        localStorage.setItem('authToken', data.token);
        // Store consolidated user object
        localStorage.setItem('propertyuser', JSON.stringify({ ...data.user, token: data.token }));
        console.log('✅ Background mock login succeeded');
        return data.token;
      }
      return null;
    } catch (error) {
      console.error('Background login error:', error);
      return null;
    }
  }, []);

  // Helper function to get auth headers
  const getAuthHeaders = useCallback(() => {
    const headers = {
      'Content-Type': 'application/json'
    };

    // Try to get token from localStorage
    const user = localStorage.getItem('propertyuser');
    if (user) {
      try {
        const userData = JSON.parse(user);
        // Check if user has a token property
        if (userData.token) {
          headers['Authorization'] = `Bearer ${userData.token}`;
        }
      } catch (error) {
        console.warn('Failed to parse user data from localStorage:', error);
      }
    }

    // Also check for direct token storage
    const token = localStorage.getItem('token') || localStorage.getItem('authToken') || localStorage.getItem('jwt');
    if (token && !headers['Authorization']) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // TEMPORARY: If no token found, attempt to get one by logging in with hardcoded credentials
    if (!headers['Authorization']) {
      console.warn('🔐 No auth token found, attempting automatic login...');
      performBackgroundLogin().then(token => {
        if (token) {
          localStorage.setItem('jwt', token);
          console.log('✅ Background login successful, token stored');
        }
      }).catch(err => {
        console.error('❌ Background login failed:', err);
      });
    }

    console.log('🔐 Auth headers:', headers['Authorization'] ? 'Token included' : 'No token found');
    return headers;
  }, [performBackgroundLogin]);

  const expenseCategories = [
    {
      id: 'material',
      label: 'Material Purchase',
      icon: <Package size={18} />,
      color: 'blue',
      fields: ['itemName', 'quantity', 'rate', 'supplier', 'billNumber', 'date', 'totalAmount']
    },
    {
      id: 'labor',
      label: 'Labor Salary',
      icon: <Users size={18} />,
      color: 'green',
      fields: ['workerName', 'days', 'dailyWage', 'workType', 'billNumber', 'amount', 'date', 'totalAmount']
    },
    {
      id: 'contractor',
      label: 'Contractor Bill',
      icon: <HardHat size={18} />,
      color: 'purple',
      fields: ['contractorName', 'workDetails', 'amount', 'billNumber', 'date', 'paymentStatus']
    },
    {
      id: 'engineer',
      label: 'Engineer Bill',
      icon: <Wrench size={18} />,
      color: 'orange',
      fields: ['engineerName', 'serviceType', 'amount', 'period', 'date', 'paymentStatus']
    },
    {
      id: 'other',
      label: 'Other Expenses',
      icon: <Truck size={18} />,
      color: 'red',
      fields: ['expenseType', 'description', 'amount', 'vendor', 'date', 'billNumber']
    }
  ];

  const [formData, setFormData] = useState({});

  
  // Auto-calculate totalAmount for material and labor categories
  useEffect(() => {
    // For material: quantity * rate = totalAmount
    if (activeTab === 'material' && formData.quantity && formData.rate) {
      const calculatedTotal = Number(formData.quantity) * Number(formData.rate);
      if (calculatedTotal !== Number(formData.totalAmount)) {
        setFormData(prev => ({
          ...prev,
          totalAmount: calculatedTotal
        }));
      }
    }
    
    // For labor: days * dailyWage = totalAmount
    if (activeTab === 'labor' && formData.days && formData.dailyWage) {
      const calculatedTotal = Number(formData.days) * Number(formData.dailyWage);
      if (calculatedTotal !== Number(formData.totalAmount)) {
        setFormData(prev => ({
          ...prev,
          totalAmount: calculatedTotal
        }));
      }
    }
  }, [formData.quantity, formData.rate, formData.days, formData.dailyWage, formData.totalAmount, activeTab]);

  const fetchExpenses = useCallback(async () => {
    try {
      console.log('🔄 Fetching expenses from API...');
      const response = await fetch('https://property-backend-new.onrender.com/api/construction/expenses', {
        headers: getAuthHeaders()
      });
      console.log('📡 Response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('📊 Received expense data:', data);
        console.log('📝 Number of expenses:', data.expenses?.length || 0);
        
        if (data.expenses) {
          setExpenses(data.expenses);
          console.log('✅ Expenses state updated with', data.expenses.length, 'items');
        } else {
          console.log('⚠️ No expenses array in response, using full data');
          setExpenses(data);
        }
      } else {
        console.error('❌ Failed to fetch expenses:', response.statusText);
      }
    } catch (error) {
      console.error('❌ Error fetching expenses:', error);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    // Load expenses from backend
    fetchExpenses();
  }, [fetchExpenses]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // If editing, use update handler instead
    if (editingExpense) {
      return handleUpdateExpense(e);
    }
    
    try {
      const expenseData = {
        ...formData,
        category: activeTab,
        createdAt: new Date()
      };

      // Ensure totalAmount is calculated for material category
      if (activeTab === 'material' && formData.quantity && formData.rate) {
        expenseData.totalAmount = Number(formData.quantity) * Number(formData.rate);
      }

      // Ensure totalAmount is calculated for labor category
      if (activeTab === 'labor' && formData.days && formData.dailyWage) {
        expenseData.totalAmount = Number(formData.days) * Number(formData.dailyWage);
      }

      // Convert numeric fields to numbers
      if (expenseData.amount) {
        expenseData.amount = Number(expenseData.amount);
      }
      if (expenseData.totalAmount) {
        expenseData.totalAmount = Number(expenseData.totalAmount);
      }

      console.log('Sending expense data:', expenseData);

      let response = await fetch('https://property-backend-new.onrender.com/api/construction/expenses', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(expenseData)
      });

      // If unauthorized, try to get a fresh token and retry
      if (response.status === 401) {
        console.log('🔐 Token expired, attempting to refresh...');
        const newToken = await performBackgroundLogin();
        
        if (newToken) {
          localStorage.setItem('jwt', newToken);
          
          // Retry the request with new token
          response = await fetch('https://property-backend-new.onrender.com/api/construction/expenses', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${newToken}`
            },
            body: JSON.stringify(expenseData)
          });
        }
      }

      const responseData = await response.json();
      console.log('Server response:', responseData);

      if (response.ok) {
        console.log('✅ Expense created successfully');
        setShowAddModal(false);
        setFormData({});
        fetchExpenses();
      } else {
        console.error('❌ Server error:', responseData);
        alert(`Error: ${responseData.error || responseData.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error adding expense:', error);
      alert('Failed to add expense. Please check the console for details.');
    }
  };

  // Handle Edit Expense
  const handleEditExpense = (expense) => {
    setEditingExpense(expense);
    setActiveTab(expense.category);
    setFormData(expense);
    setShowAddModal(true);
  };

  // Handle Update Expense with token retry
  const handleUpdateExpense = async (e) => {
    e.preventDefault();
    try {
      const expenseData = {
        ...formData,
        category: activeTab,
        updatedAt: new Date()
      };

      // Ensure totalAmount is calculated for material category
      if (activeTab === 'material' && formData.quantity && formData.rate) {
        expenseData.totalAmount = Number(formData.quantity) * Number(formData.rate);
      }

      // Ensure totalAmount is calculated for labor category
      if (activeTab === 'labor' && formData.days && formData.dailyWage) {
        expenseData.totalAmount = Number(formData.days) * Number(formData.dailyWage);
      }

      // Convert numeric fields to numbers
      if (expenseData.amount) {
        expenseData.amount = Number(expenseData.amount);
      }
      if (expenseData.totalAmount) {
        expenseData.totalAmount = Number(expenseData.totalAmount);
      }

      let response = await fetch(`https://property-backend-new.onrender.com/api/construction/expenses/${editingExpense._id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(expenseData)
      });

      // If unauthorized, try to get a fresh token and retry
      if (response.status === 401) {
        console.log('🔐 Token expired, attempting to refresh...');
        const newToken = await performBackgroundLogin();
        
        if (newToken) {
          localStorage.setItem('jwt', newToken);
          
          // Retry the request with new token
          response = await fetch(`https://property-backend-new.onrender.com/api/construction/expenses/${editingExpense._id}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${newToken}`
            },
            body: JSON.stringify(expenseData)
          });
        }
      }

      if (response.ok) {
        console.log('✅ Expense updated successfully');
        setShowAddModal(false);
        setFormData({});
        setEditingExpense(null);
        fetchExpenses();
      } else {
        const errorData = await response.json();
        alert(`Error: ${errorData.error || 'Failed to update expense'}`);
      }
    } catch (error) {
      console.error('Error updating expense:', error);
      alert('Failed to update expense. Please check the console for details.');
    }
  };

  // Handle Delete Expense
  const handleDeleteExpense = (expense) => {
    setExpenseToDelete(expense);
    setShowDeleteModal(true);
  };

  // Confirm Delete Expense with token retry
  const confirmDeleteExpense = async () => {
    try {
      let response = await fetch(`https://property-backend-new.onrender.com/api/construction/expenses/${expenseToDelete._id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      // If unauthorized, try to get a fresh token and retry
      if (response.status === 401) {
        console.log('🔐 Token expired, attempting to refresh...');
        const newToken = await performBackgroundLogin();
        
        if (newToken) {
          localStorage.setItem('jwt', newToken);
          
          // Retry the request with new token
          response = await fetch(`https://property-backend-new.onrender.com/api/construction/expenses/${expenseToDelete._id}`, {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${newToken}`
            }
          });
        }
      }

      if (response.ok) {
        console.log('✅ Expense deleted successfully');
        setShowDeleteModal(false);
        setExpenseToDelete(null);
        fetchExpenses();
      } else {
        const errorData = await response.json();
        alert(`Error: ${errorData.error || 'Failed to delete expense'}`);
      }
    } catch (error) {
      console.error('Error deleting expense:', error);
      alert('Failed to delete expense. Please check the console for details.');
    }
  };

  // Cancel Edit
  const cancelEdit = () => {
    setEditingExpense(null);
    setFormData({});
    setShowAddModal(false);
  };

  const renderFormFields = (category) => {
    switch (category) {
      case 'material':
        return (
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl border-2 border-blue-200 shadow-sm">
            <div className="flex items-center mb-6">
              <Package className="text-blue-600 mr-3" size={24} />
              <h3 className="text-lg font-bold text-blue-800">🏗️ Material Purchase Details</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  <span className="text-red-500">*</span> Item Name
                </label>
                <input
                  type="text"
                  value={formData.itemName || ''}
                  onChange={(e) => setFormData({...formData, itemName: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-blue-300 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm"
                  placeholder="🧱 e.g., Cement, Steel, Bricks, Sand"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  <span className="text-red-500">*</span> Quantity
                </label>
                <input
                  type="text"
                  value={formData.quantity || ''}
                  onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-blue-300 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm"
                  placeholder="📦 e.g., 100 bags, 2 tons, 1000 pieces"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  <span className="text-red-500">*</span> Rate per Unit (₹)
                </label>
                <input
                  type="number"
                  value={formData.rate || ''}
                  onChange={(e) => setFormData({...formData, rate: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-blue-300 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm"
                  placeholder="💰 Rate per unit"
                  min="0"
                  step="0.01"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  <span className="text-red-500">*</span> Supplier Name
                </label>
                <input
                  type="text"
                  value={formData.supplier || ''}
                  onChange={(e) => setFormData({...formData, supplier: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-blue-300 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm"
                  placeholder="🏪 Supplier/Shop name"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  📄 Bill/Invoice Number
                </label>
                <input
                  type="text"
                  value={formData.billNumber || ''}
                  onChange={(e) => setFormData({...formData, billNumber: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-blue-300 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm"
                  placeholder="📄 Bill/Invoice number (optional)"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  💵 Total Amount (₹)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={formData.totalAmount || (formData.quantity && formData.rate ? parseFloat(formData.quantity.match(/\d+/)?.[0] || 0) * formData.rate : '')}
                    onChange={(e) => setFormData({...formData, totalAmount: e.target.value})}
                    className="w-full p-4 border-2 border-gray-300 rounded-lg bg-blue-50 focus:ring-3 focus:ring-blue-300 focus:border-blue-500 transition-all duration-200 shadow-sm"
                    placeholder="Auto-calculated total"
                    readOnly={formData.quantity && formData.rate}
                  />
                  {formData.quantity && formData.rate && (
                    <div className="mt-3 p-3 bg-blue-100 border border-blue-300 rounded-lg">
                      <p className="text-sm text-blue-800 font-medium flex items-center">
                        🧮 <strong className="ml-1">Calculation:</strong> 
                        <span className="ml-2">{parseFloat(formData.quantity.match(/\d+/)?.[0] || 0)} × ₹{formData.rate} = ₹{(parseFloat(formData.quantity.match(/\d+/)?.[0] || 0) * formData.rate).toLocaleString('en-IN')}</span>
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );

      case 'labor':
        return (
          <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl border-2 border-green-200 shadow-sm">
            <div className="flex items-center mb-6">
              <Users className="text-green-600 mr-3" size={24} />
              <h3 className="text-lg font-bold text-green-800">👷 Labor Salary Details</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  <span className="text-red-500">*</span> Worker Name
                </label>
                <input
                  type="text"
                  value={formData.workerName || ''}
                  onChange={(e) => setFormData({...formData, workerName: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-green-300 focus:border-green-500 transition-all duration-200 bg-white shadow-sm"
                  placeholder="👤 Worker's full name"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  <span className="text-red-500">*</span> Work Type
                </label>
                <select
                  value={formData.workType || ''}
                  onChange={(e) => setFormData({...formData, workType: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-green-300 focus:border-green-500 transition-all duration-200 bg-white shadow-sm"
                  required
                >
                  <option value="">🔽 Select work type</option>
                  <option value="Mason">🧱 Mason (राजगीर)</option>
                  <option value="Helper">🤝 Helper (मदतनीस)</option>
                  <option value="Electrician">⚡ Electrician (विजेतज्ञ)</option>
                  <option value="Plumber">🔧 Plumber (नळकार)</option>
                  <option value="Painter">🎨 Painter (रंगकार)</option>
                  <option value="Carpenter">🔨 Carpenter (सुतार)</option>
                  <option value="General Labor">👷 General Labor (सामान्य कामगार)</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  <span className="text-red-500">*</span> Number of Days
                </label>
                <input
                  type="number"
                  value={formData.days || ''}
                  onChange={(e) => setFormData({...formData, days: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-green-300 focus:border-green-500 transition-all duration-200 bg-white shadow-sm"
                  placeholder="📅 Working days (e.g., 15)"
                  min="1"
                  max="31"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  <span className="text-red-500">*</span> Daily Wage (₹)
                </label>
                <input
                  type="number"
                  value={formData.dailyWage || ''}
                  onChange={(e) => setFormData({...formData, dailyWage: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-green-300 focus:border-green-500 transition-all duration-200 bg-white shadow-sm"
                  placeholder="💰 Per day wage (e.g., 500)"
                  min="0"
                  step="0.01"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  📄 Bill Number
                </label>
                <input
                  type="text"
                  value={formData.billNumber || ''}
                  onChange={(e) => setFormData({...formData, billNumber: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-green-300 focus:border-green-500 transition-all duration-200 bg-white shadow-sm"
                  placeholder="📄 Receipt number (optional)"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  💸 Payment Amount (₹)
                </label>
                <input
                  type="number"
                  value={formData.amount || ''}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-green-300 focus:border-green-500 transition-all duration-200 bg-white shadow-sm"
                  placeholder="💸 Actual payment made"
                  min="0"
                  step="0.01"
                />
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  💵 Total Salary (₹)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={formData.totalAmount || (formData.days && formData.dailyWage ? formData.days * formData.dailyWage : '')}
                    onChange={(e) => setFormData({...formData, totalAmount: e.target.value})}
                    className="w-full p-4 border-2 border-gray-300 rounded-lg bg-green-50 focus:ring-3 focus:ring-green-300 focus:border-green-500 transition-all duration-200 shadow-sm"
                    placeholder="Auto-calculated total salary"
                    readOnly={formData.days && formData.dailyWage}
                  />
                  {formData.days && formData.dailyWage && (
                    <div className="mt-3 p-4 bg-green-100 border border-green-300 rounded-lg">
                      <p className="text-sm text-green-800 font-bold flex items-center">
                        🧮 <strong className="ml-1">Salary Calculation:</strong>
                      </p>
                      <p className="text-base text-green-700 mt-1 flex items-center">
                        📅 <span className="ml-2">{formData.days} days × ₹{formData.dailyWage} per day = </span>
                        <span className="ml-2 text-green-800 font-bold text-lg">₹{(formData.days * formData.dailyWage).toLocaleString('en-IN')}</span>
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );

      case 'contractor':
        return (
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl border-2 border-purple-200 shadow-sm">
            <div className="flex items-center mb-6">
              <HardHat className="text-purple-600 mr-3" size={24} />
              <h3 className="text-lg font-bold text-purple-800">🏗️ Contractor Bill Details</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  <span className="text-red-500">*</span> Contractor Name
                </label>
                <input
                  type="text"
                  value={formData.contractorName || ''}
                  onChange={(e) => setFormData({...formData, contractorName: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-purple-300 focus:border-purple-500 transition-all duration-200 bg-white shadow-sm"
                  placeholder="🏢 Contractor company/person name"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  <span className="text-red-500">*</span> Bill Amount (₹)
                </label>
                <input
                  type="number"
                  value={formData.amount || ''}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-purple-300 focus:border-purple-500 transition-all duration-200 bg-white shadow-sm"
                  placeholder="💰 Total bill amount"
                  min="0"
                  step="0.01"
                  required
                />
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  <span className="text-red-500">*</span> Work Details
                </label>
                <textarea
                  value={formData.workDetails || ''}
                  onChange={(e) => setFormData({...formData, workDetails: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-purple-300 focus:border-purple-500 transition-all duration-200 bg-white shadow-sm resize-none"
                  placeholder="📝 Detailed description of work done (e.g., Foundation work, Roofing, Electrical installation)"
                  rows="4"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  📄 Bill Number
                </label>
                <input
                  type="text"
                  value={formData.billNumber || ''}
                  onChange={(e) => setFormData({...formData, billNumber: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-purple-300 focus:border-purple-500 transition-all duration-200 bg-white shadow-sm"
                  placeholder="📄 Invoice number (optional)"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  💳 Payment Status
                </label>
                <select
                  value={formData.paymentStatus || 'Pending'}
                  onChange={(e) => setFormData({...formData, paymentStatus: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-purple-300 focus:border-purple-500 transition-all duration-200 bg-white shadow-sm"
                >
                  <option value="Pending">🟡 Pending</option>
                  <option value="Paid">🟢 Paid</option>
                  <option value="Partial">🟠 Partial</option>
                </select>
              </div>
            </div>
            {formData.amount && (
              <div className="mt-4 p-4 bg-purple-100 border border-purple-300 rounded-lg">
                <p className="text-sm text-purple-800 font-medium flex items-center">
                  💰 <strong className="ml-1">Bill Summary:</strong>
                  <span className="ml-2">Total Amount: ₹{Number(formData.amount).toLocaleString('en-IN')}</span>
                  <span className="ml-4">Status: {formData.paymentStatus || 'Pending'}</span>
                </p>
              </div>
            )}
          </div>
        );

      case 'engineer':
        return (
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-xl border-2 border-orange-200 shadow-sm">
            <div className="flex items-center mb-6">
              <Wrench className="text-orange-600 mr-3" size={24} />
              <h3 className="text-lg font-bold text-orange-800">⚙️ Engineer Bill Details</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  <span className="text-red-500">*</span> Engineer Name
                </label>
                <input
                  type="text"
                  value={formData.engineerName || ''}
                  onChange={(e) => setFormData({...formData, engineerName: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-orange-300 focus:border-orange-500 transition-all duration-200 bg-white shadow-sm"
                  placeholder="👨‍💼 Engineer's full name"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  <span className="text-red-500">*</span> Service Type
                </label>
                <select
                  value={formData.serviceType || ''}
                  onChange={(e) => setFormData({...formData, serviceType: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-orange-300 focus:border-orange-500 transition-all duration-200 bg-white shadow-sm"
                  required
                >
                  <option value="">🔽 Select service type</option>
                  <option value="Site Engineer">🏗️ Site Engineer (साईट इंजिनीयर)</option>
                  <option value="Supervisor">👷‍♂️ Supervisor (सुपरवायझर)</option>
                  <option value="Structural Engineer">🏢 Structural Engineer (स्ट्रक्चरल इंजिनीयर)</option>
                  <option value="Architect">📐 Architect (आर्किटेक्ट)</option>
                  <option value="Consultant">💼 Consultant (सल्लागार)</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  <span className="text-red-500">*</span> Professional Fee (₹)
                </label>
                <input
                  type="number"
                  value={formData.amount || ''}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-orange-300 focus:border-orange-500 transition-all duration-200 bg-white shadow-sm"
                  placeholder="💰 Professional fee amount"
                  min="0"
                  step="0.01"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  <span className="text-red-500">*</span> Service Period
                </label>
                <input
                  type="text"
                  value={formData.period || ''}
                  onChange={(e) => setFormData({...formData, period: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-orange-300 focus:border-orange-500 transition-all duration-200 bg-white shadow-sm"
                  placeholder="📅 e.g., Nov 2024, Monthly, One-time"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  📄 Bill Number
                </label>
                <input
                  type="text"
                  value={formData.billNumber || ''}
                  onChange={(e) => setFormData({...formData, billNumber: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-orange-300 focus:border-orange-500 transition-all duration-200 bg-white shadow-sm"
                  placeholder="📄 Invoice number (optional)"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  💳 Payment Status
                </label>
                <select
                  value={formData.paymentStatus || 'Pending'}
                  onChange={(e) => setFormData({...formData, paymentStatus: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-orange-300 focus:border-orange-500 transition-all duration-200 bg-white shadow-sm"
                >
                  <option value="Pending">🟡 Pending</option>
                  <option value="Paid">🟢 Paid</option>
                  <option value="Partial">🟠 Partial</option>
                </select>
              </div>
            </div>
            {formData.amount && formData.serviceType && (
              <div className="mt-4 p-4 bg-orange-100 border border-orange-300 rounded-lg">
                <p className="text-sm text-orange-800 font-medium flex items-center">
                  💰 <strong className="ml-1">Professional Fee:</strong>
                  <span className="ml-2">{formData.serviceType} - ₹{Number(formData.amount).toLocaleString('en-IN')}</span>
                </p>
                <p className="text-sm text-orange-700 mt-1">
                  📅 Period: {formData.period || 'Not specified'} • Status: <span className={`font-medium ${formData.paymentStatus === 'Paid' ? 'text-green-600' : formData.paymentStatus === 'Partial' ? 'text-yellow-600' : 'text-red-600'}`}>
                    {formData.paymentStatus || 'Pending'}
                  </span>
                </p>
              </div>
            )}
          </div>
        );

      case 'other':
        return (
          <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-xl border-2 border-red-200 shadow-sm">
            <div className="flex items-center mb-6">
              <Truck className="text-red-600 mr-3" size={24} />
              <h3 className="text-lg font-bold text-red-800">🔧 Other Expenses Details</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  <span className="text-red-500">*</span> Expense Type
                </label>
                <select
                  value={formData.expenseType || ''}
                  onChange={(e) => setFormData({...formData, expenseType: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-red-300 focus:border-red-500 transition-all duration-200 bg-white shadow-sm"
                  required
                >
                  <option value="">🔽 Select expense type</option>
                  <option value="Transport">🚚 Transport (परिवहन)</option>
                  <option value="Food">🍽️ Food (खाना)</option>
                  <option value="Office Supplies">📋 Office Supplies (कार्यालयीन सामग्री)</option>
                  <option value="Utilities">⚡ Utilities (उपयोगिता)</option>
                  <option value="Equipment Rental">🏗️ Equipment Rental (उपकरण भाडे)</option>
                  <option value="Safety Equipment">🦺 Safety Equipment (सुरक्षा उपकरणे)</option>
                  <option value="Miscellaneous">📦 Miscellaneous (इतर)</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  <span className="text-red-500">*</span> Amount (₹)
                </label>
                <input
                  type="number"
                  value={formData.amount || ''}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-red-300 focus:border-red-500 transition-all duration-200 bg-white shadow-sm"
                  placeholder="💰 Expense amount"
                  min="0"
                  step="0.01"
                  required
                />
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  <span className="text-red-500">*</span> Description
                </label>
                <textarea
                  value={formData.description || ''}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-red-300 focus:border-red-500 transition-all duration-200 bg-white shadow-sm resize-none"
                  placeholder="📝 Detailed description of expense (e.g., Fuel for truck, Office stationery, Worker lunch)"
                  rows="4"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  <span className="text-red-500">*</span> Vendor/Shop
                </label>
                <input
                  type="text"
                  value={formData.vendor || ''}
                  onChange={(e) => setFormData({...formData, vendor: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-red-300 focus:border-red-500 transition-all duration-200 bg-white shadow-sm"
                  placeholder="🏪 Vendor/Shop name"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  📄 Bill Number
                </label>
                <input
                  type="text"
                  value={formData.billNumber || ''}
                  onChange={(e) => setFormData({...formData, billNumber: e.target.value})}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-3 focus:ring-red-300 focus:border-red-500 transition-all duration-200 bg-white shadow-sm"
                  placeholder="📄 Receipt/Bill number (optional)"
                />
              </div>
            </div>
            {formData.amount && formData.expenseType && (
              <div className="mt-4 p-4 bg-red-100 border border-red-300 rounded-lg">
                <p className="text-sm text-red-800 font-medium flex items-center">
                  💰 <strong className="ml-1">Expense Summary:</strong>
                  <span className="ml-2">{formData.expenseType} - ₹{Number(formData.amount).toLocaleString('en-IN')}</span>
                </p>
                <p className="text-sm text-red-700 mt-1">
                  🏪 Vendor: {formData.vendor || 'Not specified'} • 📋 Type: {formData.expenseType}
                </p>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  const getColorClasses = (color) => {
    const colors = {
      blue: 'from-blue-500 to-blue-600 text-blue-600 bg-blue-50 border-blue-200',
      green: 'from-green-500 to-green-600 text-green-600 bg-green-50 border-green-200',
      purple: 'from-purple-500 to-purple-600 text-purple-600 bg-purple-50 border-purple-200',
      orange: 'from-orange-500 to-orange-600 text-orange-600 bg-orange-50 border-orange-200',
      red: 'from-red-500 to-red-600 text-red-600 bg-red-50 border-red-200'
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">🧱 Expense Management</h2>
        <p className="text-gray-600">Track and manage all construction site expenses</p>
      </div>

      {/* Category Tabs */}
      <div className="flex space-x-2 mb-6 overflow-x-auto pb-2">
        {expenseCategories.map((category) => (
          <button
            key={category.id}
            onClick={() => setActiveTab(category.id)}
            className={`flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 whitespace-nowrap ${
              activeTab === category.id
                ? `bg-gradient-to-r ${getColorClasses(category.color).split(' ')[0]} ${getColorClasses(category.color).split(' ')[1]} text-white shadow-lg`
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {category.icon}
            <span>{category.label}</span>
          </button>
        ))}
      </div>

      {/* Action Bar */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search expenses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button className="flex items-center space-x-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
            <Filter size={20} />
            <span>Filter</span>
          </button>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-200"
        >
          <Plus size={20} />
          <span>Add Expense</span>
        </button>
      </div>

      {/* Expenses Table */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className={`p-4 border-b bg-gradient-to-r ${getColorClasses(
          activeTab === 'material' ? 'blue' :
          activeTab === 'labor' ? 'green' :
          activeTab === 'contractor' ? 'purple' :
          activeTab === 'engineer' ? 'orange' : 'red'
        ).split(' ')[0]} ${getColorClasses(
          activeTab === 'material' ? 'blue' :
          activeTab === 'labor' ? 'green' :
          activeTab === 'contractor' ? 'purple' :
          activeTab === 'engineer' ? 'orange' : 'red'
        ).split(' ')[1]} text-white`}>
          <div className="flex items-center space-x-3">
            {expenseCategories.find(cat => cat.id === activeTab)?.icon}
            <h3 className="text-lg font-semibold">
              📊 {expenseCategories.find(cat => cat.id === activeTab)?.label} Records
            </h3>
          </div>
        </div>

        {expenses.filter(expense => expense.category === activeTab).length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b-2 border-gray-200">
                <tr>
                  {/* Dynamic headers based on category */}
                  {activeTab === 'material' && (
                    <>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">📦 Item Details</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">🏪 Supplier</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">📊 Quantity</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">💰 Rate</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">🧾 Bill No</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">💵 Total Amount</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">📅 Date</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">⚡ Actions</th>
                    </>
                  )}
                  {activeTab === 'labor' && (
                    <>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">👷 Worker Details</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">🔨 Work Type</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">⏰ Days/Hours</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">💰 Rate</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">💵 Total Salary</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">📅 Date</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">⚡ Actions</th>
                    </>
                  )}
                  {activeTab === 'contractor' && (
                    <>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">🏗️ Contractor</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">📋 Work Details</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">🧾 Bill No</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">💰 Amount</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">💳 Payment Status</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">📅 Date</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">⚡ Actions</th>
                    </>
                  )}
                  {activeTab === 'engineer' && (
                    <>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">👨‍💼 Engineer</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">🔧 Service Type</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">📅 Period</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">🧾 Bill No</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">💰 Amount</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">💳 Status</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">📅 Date</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">⚡ Actions</th>
                    </>
                  )}
                  {activeTab === 'other' && (
                    <>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">📝 Expense Type</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">📄 Description</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">🏪 Vendor</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">🧾 Bill No</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">💰 Amount</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">📅 Date</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">⚡ Actions</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {expenses
                  .filter(expense => expense.category === activeTab)
                  .map((expense, index) => (
                    <tr key={index} className={`hover:bg-gray-50 transition-colors ${
                      index % 2 === 0 ? 'bg-white' : 'bg-gray-25'
                    }`}>
                      {/* Material Purchase Table Row */}
                      {expense.category === 'material' && (
                        <>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <Package className="text-blue-600 mr-3" size={20} />
                              <div>
                                <div className="text-sm font-medium text-gray-900">{expense.itemName}</div>
                                <div className="text-xs text-gray-500">Material Item</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{expense.supplier}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                              {expense.quantity}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₹{expense.rate}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{expense.billNumber}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-lg font-bold text-blue-600">₹{expense.totalAmount}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(expense.date).toLocaleDateString('en-IN')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex space-x-2">
                              <button 
                                onClick={() => handleEditExpense(expense)}
                                className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50 transition-colors"
                                title="Edit expense"
                              >
                                <Edit size={16} />
                              </button>
                              <button 
                                onClick={() => handleDeleteExpense(expense)}
                                className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                                title="Delete expense"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </>
                      )}

                      {/* Labor Salary Table Row */}
                      {expense.category === 'labor' && (
                        <>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <Users className="text-green-600 mr-3" size={20} />
                              <div>
                                <div className="text-sm font-medium text-gray-900">{expense.workerName}</div>
                                <div className="text-xs text-gray-500">Worker</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                              {expense.workType}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {expense.days || expense.hours} {expense.days ? 'days' : 'hours'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₹{expense.rate}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-lg font-bold text-green-600">₹{expense.totalSalary}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(expense.date).toLocaleDateString('en-IN')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex space-x-2">
                              <button 
                                onClick={() => handleEditExpense(expense)}
                                className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50 transition-colors"
                                title="Edit expense"
                              >
                                <Edit size={16} />
                              </button>
                              <button 
                                onClick={() => handleDeleteExpense(expense)}
                                className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                                title="Delete expense"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </>
                      )}

                      {/* Contractor Bill Table Row */}
                      {expense.category === 'contractor' && (
                        <>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <Hammer className="text-purple-600 mr-3" size={20} />
                              <div>
                                <div className="text-sm font-medium text-gray-900">{expense.contractorName}</div>
                                <div className="text-xs text-gray-500">Contractor</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-900 max-w-xs truncate">{expense.workDetails}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{expense.billNumber}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-lg font-bold text-purple-600">₹{expense.amount}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              expense.paymentStatus === 'Paid' ? 'bg-green-100 text-green-800' :
                              expense.paymentStatus === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {expense.paymentStatus}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(expense.date).toLocaleDateString('en-IN')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex space-x-2">
                              <button 
                                onClick={() => handleEditExpense(expense)}
                                className="text-purple-600 hover:text-purple-900 p-1 rounded hover:bg-purple-50 transition-colors"
                                title="Edit expense"
                              >
                                <Edit size={16} />
                              </button>
                              <button 
                                onClick={() => handleDeleteExpense(expense)}
                                className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                                title="Delete expense"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </>
                      )}

                      {/* Engineer Bill Table Row */}
                      {expense.category === 'engineer' && (
                        <>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <Wrench className="text-orange-600 mr-3" size={20} />
                              <div>
                                <div className="text-sm font-medium text-gray-900">{expense.engineerName}</div>
                                <div className="text-xs text-gray-500">Engineer</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 py-1 text-xs font-medium bg-orange-100 text-orange-800 rounded-full">
                              {expense.serviceType}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{expense.period}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{expense.billNumber}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-lg font-bold text-orange-600">₹{expense.amount}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              expense.paymentStatus === 'Paid' ? 'bg-green-100 text-green-800' :
                              expense.paymentStatus === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {expense.paymentStatus}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(expense.date).toLocaleDateString('en-IN')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex space-x-2">
                              <button 
                                onClick={() => handleEditExpense(expense)}
                                className="text-orange-600 hover:text-orange-900 p-1 rounded hover:bg-orange-50 transition-colors"
                                title="Edit expense"
                              >
                                <Edit size={16} />
                              </button>
                              <button 
                                onClick={() => handleDeleteExpense(expense)}
                                className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                                title="Delete expense"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </>
                      )}

                      {/* Other Expenses Table Row */}
                      {expense.category === 'other' && (
                        <>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <Truck className="text-gray-600 mr-3" size={20} />
                              <div>
                                <div className="text-sm font-medium text-gray-900">{expense.expenseType}</div>
                                <div className="text-xs text-gray-500">Other Expense</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-900 max-w-xs truncate">{expense.description}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{expense.vendor}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{expense.billNumber}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-lg font-bold text-gray-600">₹{expense.amount}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(expense.date).toLocaleDateString('en-IN')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex space-x-2">
                              <button 
                                onClick={() => handleEditExpense(expense)}
                                className="text-gray-600 hover:text-gray-900 p-1 rounded hover:bg-gray-50 transition-colors"
                                title="Edit expense"
                              >
                                <Edit size={16} />
                              </button>
                              <button 
                                onClick={() => handleDeleteExpense(expense)}
                                className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                                title="Delete expense"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
              </tbody>
            </table>

            {/* Table Footer with Summary */}
            <div className={`px-6 py-4 bg-gradient-to-r ${getColorClasses(
              activeTab === 'material' ? 'blue' :
              activeTab === 'labor' ? 'green' :
              activeTab === 'contractor' ? 'purple' :
              activeTab === 'engineer' ? 'orange' : 'red'
            ).split(' ')[0]} ${getColorClasses(
              activeTab === 'material' ? 'blue' :
              activeTab === 'labor' ? 'green' :
              activeTab === 'contractor' ? 'purple' :
              activeTab === 'engineer' ? 'orange' : 'red'
            ).split(' ')[1]} text-white`}>
              <div className="flex justify-between items-center">
                <div className="text-sm">
                  📊 Total Records: <span className="font-bold">{expenses.filter(expense => expense.category === activeTab).length}</span>
                </div>
                <div className="text-lg font-bold">
                  💰 Total Amount: ₹{expenses
                    .filter(expense => expense.category === activeTab)
                    .reduce((total, expense) => {
                      const amount = expense.totalAmount || expense.totalSalary || expense.amount || 0;
                      return total + parseFloat(amount || 0);
                    }, 0)
                    .toLocaleString('en-IN')}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="mb-4">
              {expenseCategories.find(cat => cat.id === activeTab)?.icon}
            </div>
            <p className="text-gray-500">No expenses recorded yet</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Add First Expense
            </button>
          </div>
        )}
      </div>

      {/* Add Expense Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto transform transition-all duration-300 scale-100">
            {/* Enhanced Modal Header */}
            <div className={`p-6 border-b border-gray-200 bg-gradient-to-r ${getColorClasses(
              activeTab === 'material' ? 'blue' :
              activeTab === 'labor' ? 'green' :
              activeTab === 'contractor' ? 'purple' :
              activeTab === 'engineer' ? 'orange' : 'red'
            ).split(' ')[0]} ${getColorClasses(
              activeTab === 'material' ? 'blue' :
              activeTab === 'labor' ? 'green' :
              activeTab === 'contractor' ? 'purple' :
              activeTab === 'engineer' ? 'orange' : 'red'
            ).split(' ')[1]} text-white rounded-t-xl`}>
              <div className="flex items-center space-x-3">
                {expenseCategories.find(cat => cat.id === activeTab)?.icon}
                <h3 className="text-xl font-semibold">
                  {editingExpense ? '✏️ Edit' : '✨ Add'} {expenseCategories.find(cat => cat.id === activeTab)?.label}
                </h3>
              </div>
              <p className="text-white/80 text-sm mt-1">
                {editingExpense ? 'Update the expense details' : 'Fill in the details to record your expense'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="p-6 bg-gray-50">
              <div className="bg-white rounded-lg p-6 shadow-sm">
                {renderFormFields(activeTab)}
                
                <div className="mt-6">
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    📅 <span className="ml-1">Date *</span>
                  </label>
                  <input
                    type="date"
                    value={formData.date || ''}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400"
                    required
                  />
                </div>
              </div>

              <div className="flex space-x-4 mt-8">
                <button
                  type="button"
                  onClick={editingExpense ? cancelEdit : () => setShowAddModal(false)}
                  className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 font-medium"
                >
                  ❌ Cancel
                </button>
                <button
                  type="submit"
                  className={`flex-1 px-6 py-3 bg-gradient-to-r ${getColorClasses(
                    activeTab === 'material' ? 'blue' :
                    activeTab === 'labor' ? 'green' :
                    activeTab === 'contractor' ? 'purple' :
                    activeTab === 'engineer' ? 'orange' : 'red'
                  ).split(' ')[0]} ${getColorClasses(
                    activeTab === 'material' ? 'blue' :
                    activeTab === 'labor' ? 'green' :
                    activeTab === 'contractor' ? 'purple' :
                    activeTab === 'engineer' ? 'orange' : 'red'
                  ).split(' ')[1]} text-white rounded-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 font-semibold flex items-center justify-center space-x-2`}
                >
                  <span>{editingExpense ? '💾' : '💾'}</span>
                  <span>{editingExpense ? 'Update Expense' : 'Add Expense'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && expenseToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full transform transition-all duration-300 scale-100">
            <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-t-xl">
              <div className="flex items-center space-x-3">
                <Trash2 size={24} />
                <h3 className="text-xl font-semibold">🗑️ Delete Expense</h3>
              </div>
              <p className="text-white/80 text-sm mt-1">
                This action cannot be undone
              </p>
            </div>
            
            <div className="p-6">
              <div className="mb-6">
                <p className="text-gray-700 mb-4">
                  Are you sure you want to delete this expense?
                </p>
                <div className="bg-gray-50 p-4 rounded-lg border">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-gray-900">
                        {expenseToDelete.itemName || expenseToDelete.workerName || expenseToDelete.contractorName || expenseToDelete.engineerName || expenseToDelete.expenseType}
                      </p>
                      <p className="text-sm text-gray-600">
                        {expenseCategories.find(cat => cat.id === expenseToDelete.category)?.label}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg text-red-600">
                        ₹{expenseToDelete.totalAmount || expenseToDelete.totalSalary || expenseToDelete.amount}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(expenseToDelete.date).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 font-medium"
                >
                  ❌ Cancel
                </button>
                <button
                  onClick={confirmDeleteExpense}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 font-semibold flex items-center justify-center space-x-2"
                >
                  <span>🗑️</span>
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpenseSection;