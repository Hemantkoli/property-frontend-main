import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Truck, 
  Fuel, 
  Users, 
  Package,
  Edit,
  Trash2,
  Calendar,
  MapPin,
  Save,
  X,
  DollarSign,
  Clock,
  FileText
} from 'lucide-react';

const ExpenseTracker = ({ onDataUpdate }) => {
  const [activeExpenseType, setActiveExpenseType] = useState('jcb');
  const [showAddModal, setShowAddModal] = useState(false);
  const [expenses, setExpenses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSite, setSelectedSite] = useState('all');
  const [formData, setFormData] = useState({});

  const expenseTypes = [
    {
      id: 'jcb',
      label: 'JCB Bill',
      icon: <Truck size={18} />,
      color: 'orange',
      description: 'Excavator, bulldozer, and heavy machinery costs'
    },
    {
      id: 'diesel',
      label: 'Diesel & Tractor Cost',
      icon: <Fuel size={18} />,
      color: 'yellow',
      description: 'Fuel expenses and tractor rental'
    },
    {
      id: 'labor',
      label: 'Labor Salary',
      icon: <Users size={18} />,
      color: 'green',
      description: 'Worker wages and contractor payments'
    },
    {
      id: 'material',
      label: 'Material & Transport',
      icon: <Package size={18} />,
      color: 'blue',
      description: 'Raw materials and transportation costs'
    }
  ];

  const [sites, setSites] = useState([{ id: 'all', name: 'All Sites' }]);

  useEffect(() => {
    fetchSites();
  }, []);

  useEffect(() => {
    fetchExpenses();
  }, [activeExpenseType, selectedSite]);

  const fetchSites = async () => {
    try {
      const response = await fetch('https://property-backend-new.onrender.com/api/construction/sites', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      if (data.success && data.sites) {
        const sitesArray = [
          { id: 'all', name: 'All Sites' },
          ...data.sites.map(site => ({
            id: site.siteName,
            name: site.siteName
          }))
        ];
        setSites(sitesArray);
      }
    } catch (error) {
      console.error('Error fetching sites:', error);
    }
  };

  const fetchExpenses = async () => {
    try {
      // Fetch real expenses from API
      const expenseParams = new URLSearchParams();
      if (activeExpenseType !== 'all') {
        expenseParams.append('category', activeExpenseType);
      }
      if (selectedSite !== 'all') {
        expenseParams.append('site', selectedSite);
      }

      console.log('Fetching expenses with params:', Object.fromEntries(expenseParams));
      const response = await fetch(`https://property-backend-new.onrender.com/api/construction/expenses?${expenseParams}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      
      console.log('Expense API response:', data);
      
      if (data.success && data.expenses) {
        // Filter expenses based on active type
        const filteredExpenses = data.expenses.filter(exp => {
          if (activeExpenseType === 'all') return true;
          return exp.category === activeExpenseType || exp.type === activeExpenseType;
        });
        setExpenses(filteredExpenses);
      } else {
        setExpenses([]);
      }
    } catch (error) {
      console.error('Error fetching expenses:', error);
      setExpenses([]);
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    if (!window.confirm('Are you sure you want to delete this expense?')) return;
    
    try {
      const response = await fetch(`https://property-backend-new.onrender.com/api/construction/expenses/${expenseId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Remove from local state and refresh
        setExpenses(expenses.filter(exp => exp._id !== expenseId));
        fetchExpenses();
      } else {
        alert('Error: ' + (data.error || 'Failed to delete expense'));
      }
    } catch (error) {
      console.error('Error deleting expense:', error);
      alert('Failed to delete expense');
    }
  };

  // Old mock data - replaced with API call above
  const mockExpenses = [
        {
          id: 1,
          type: 'jcb',
          siteName: 'Site A - Residential Complex',
          description: 'Excavation work for foundation',
          amount: 45000,
          operatorName: 'Ramesh Kumar',
          hours: 8,
          rate: 5625,
          date: '2024-11-10',
          billNumber: 'JCB-001',
          vehicleNumber: 'MH-12-AB-1234'
        },
        {
          id: 2,
          type: 'diesel',
          siteName: 'Site B - Commercial Plaza',
          description: 'Diesel for generators and tractors',
          amount: 12000,
          quantity: '200 liters',
          rate: 60,
          date: '2024-11-09',
          supplier: 'Bharat Petroleum',
          billNumber: 'FUEL-002'
        }
      ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let expenseData = {
        ...formData,
        category: activeExpenseType,
        site: selectedSite !== 'all' ? selectedSite : (formData.siteName || 'Main Site'),
        date: formData.date || new Date().toISOString().split('T')[0]
      };

      // Map frontend field names to backend field names FIRST (before deleting)
      if (activeExpenseType === 'material') {
        // Material: materialType → itemName
        expenseData.itemName = formData.materialType || formData.itemName;
        
        // If no rate provided, calculate from amount and quantity
        if (!expenseData.rate && expenseData.amount && expenseData.quantity) {
          const numericQuantity = parseFloat(expenseData.quantity.toString().match(/\d+/)?.[0]) || 1;
          expenseData.rate = parseFloat(expenseData.amount) / numericQuantity;
        }
      } else if (activeExpenseType === 'labor') {
        // Labor: Calculate dailyWage from amount and days
        if (expenseData.amount && expenseData.days) {
          expenseData.dailyWage = parseFloat(expenseData.amount) / parseFloat(expenseData.days);
        }
      } else if (activeExpenseType === 'jcb' || activeExpenseType === 'diesel') {
        expenseData.ratePerHour = formData.rate;
      }

      // NOW remove frontend-only fields that aren't in the backend model
      delete expenseData.siteName;
      delete expenseData.materialType;
      delete expenseData.workerCount;
      if (activeExpenseType === 'jcb' || activeExpenseType === 'diesel') {
        delete expenseData.rate;  // Already mapped to ratePerHour
      }

      // Ensure numeric values
      if (expenseData.hours) expenseData.hours = parseFloat(expenseData.hours);
      if (expenseData.ratePerHour) expenseData.ratePerHour = parseFloat(expenseData.ratePerHour);
      if (expenseData.rate) expenseData.rate = parseFloat(expenseData.rate);
      if (expenseData.amount) expenseData.amount = parseFloat(expenseData.amount);
      if (expenseData.dailyWage) expenseData.dailyWage = parseFloat(expenseData.dailyWage);
      if (expenseData.days) expenseData.days = parseFloat(expenseData.days);
      if (expenseData.transportCost) expenseData.transportCost = parseFloat(expenseData.transportCost);

      // Generate billNumber if not provided
      if (!expenseData.billNumber) {
        const timestamp = Date.now();
        const categoryCode = {
          'jcb': 'JCB',
          'diesel': 'FUEL',
          'labor': 'LAB',
          'material': 'MAT'
        };
        expenseData.billNumber = `${categoryCode[activeExpenseType] || 'EXP'}-${timestamp}`;
      }

      console.log('Submitting expense to backend:', expenseData);

      // Send to backend API
      const response = await fetch('https://property-backend-new.onrender.com/api/construction/expenses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(expenseData)
      });

      const result = await response.json();
      console.log('Backend response:', result);

      if (result.success) {
        // Refresh the expenses list from backend
        await fetchExpenses();
        setShowAddModal(false);
        setFormData({});
        if (onDataUpdate) onDataUpdate();
        alert('Expense added successfully!');
      } else {
        alert('Error saving expense: ' + (result.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error adding expense:', error);
      alert('Error adding expense: ' + error.message);
    }
  };

  const getColorClasses = (color) => {
    const colors = {
      orange: 'from-orange-500 to-red-500 text-orange-600 bg-orange-50 border-orange-200',
      yellow: 'from-yellow-500 to-orange-500 text-yellow-600 bg-yellow-50 border-yellow-200',
      green: 'from-green-500 to-emerald-500 text-green-600 bg-green-50 border-green-200',
      blue: 'from-blue-500 to-cyan-500 text-blue-600 bg-blue-50 border-blue-200'
    };
    return colors[color] || colors.blue;
  };

  const renderExpenseForm = () => {
    switch (activeExpenseType) {
      case 'jcb':
        return (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Site Name */}
              <div className="md:col-span-2">
                <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                  <span className="text-red-500 mr-1">*</span>
                  📍 Site Name
                </label>
                <select
                  value={formData.siteName || ''}
                  onChange={(e) => setFormData({...formData, siteName: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-3 focus:ring-orange-300 focus:border-orange-500 transition-all duration-200 bg-gray-50 hover:bg-white shadow-sm"
                  required
                >
                  <option value="">Select Development Site</option>
                  {sites.slice(1).map((site) => (
                    <option key={site.id} value={site.name}>{site.name}</option>
                  ))}
                </select>
              </div>

              {/* Operator Name */}
              <div>
                <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                  <span className="text-red-500 mr-1">*</span>
                  👤 Operator Name
                </label>
                <input
                  type="text"
                  value={formData.operatorName || ''}
                  onChange={(e) => setFormData({...formData, operatorName: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-3 focus:ring-orange-300 focus:border-orange-500 transition-all duration-200 bg-gray-50 hover:bg-white shadow-sm"
                  placeholder="JCB operator name"
                  required
                />
              </div>

              {/* Vehicle Number */}
              <div>
                <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                  <span className="text-red-500 mr-1">*</span>
                  🚜 Vehicle Number
                </label>
                <input
                  type="text"
                  value={formData.vehicleNumber || ''}
                  onChange={(e) => setFormData({...formData, vehicleNumber: e.target.value.toUpperCase()})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-3 focus:ring-orange-300 focus:border-orange-500 transition-all duration-200 bg-gray-50 hover:bg-white shadow-sm uppercase"
                  placeholder="MH-12-AB-1234"
                  required
                />
              </div>

              {/* Working Hours */}
              <div>
                <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                  <span className="text-red-500 mr-1">*</span>
                  ⏱️ Working Hours
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={formData.hours || ''}
                    onChange={(e) => {
                      const hours = parseFloat(e.target.value) || 0;
                      const amount = hours * (parseFloat(formData.rate) || 0);
                      setFormData({...formData, hours: e.target.value, amount: amount});
                    }}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-3 focus:ring-orange-300 focus:border-orange-500 transition-all duration-200 bg-gray-50 hover:bg-white shadow-sm"
                    placeholder="8"
                    min="0"
                    step="0.5"
                    required
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm font-medium">hrs</span>
                </div>
              </div>

              {/* Rate per Hour */}
              <div>
                <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                  <span className="text-red-500 mr-1">*</span>
                  💵 Rate per Hour (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">₹</span>
                  <input
                    type="number"
                    value={formData.rate || ''}
                    onChange={(e) => {
                      const rate = parseFloat(e.target.value) || 0;
                      const amount = (parseFloat(formData.hours) || 0) * rate;
                      setFormData({...formData, rate: e.target.value, amount: amount});
                    }}
                    className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-3 focus:ring-orange-300 focus:border-orange-500 transition-all duration-200 bg-gray-50 hover:bg-white shadow-sm"
                    placeholder="5000"
                    min="0"
                    step="100"
                    required
                  />
                </div>
              </div>

              {/* Total Amount */}
              <div>
                <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                  <span className="text-red-500 mr-1">*</span>
                  💰 Total Amount (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">₹</span>
                  <input
                    type="number"
                    value={formData.amount || ''}
                    onChange={(e) => setFormData({...formData, amount: parseFloat(e.target.value) || 0})}
                    className="w-full pl-10 pr-4 py-3 border-2 border-orange-200 bg-orange-50 rounded-xl focus:ring-3 focus:ring-orange-300 focus:border-orange-500 transition-all duration-200 shadow-sm font-bold text-orange-700"
                    placeholder="0"
                    min="0"
                    readOnly={formData.hours && formData.rate}
                    required
                  />
                </div>
                {formData.amount > 0 && (
                  <p className="mt-2 text-sm text-orange-600 font-medium">
                    💰 In words: ₹{new Intl.NumberFormat('en-IN').format(formData.amount)}
                  </p>
                )}
              </div>
            </div>

            {/* Bill Number */}
            <div className="mt-6">
              <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                <span className="text-red-500 mr-1">*</span>
                📋 Bill/Invoice Number
              </label>
              <input
                type="text"
                value={formData.billNumber || ''}
                onChange={(e) => setFormData({...formData, billNumber: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-3 focus:ring-orange-300 focus:border-orange-500 transition-all duration-200 bg-gray-50 hover:bg-white shadow-sm"
                placeholder="e.g., JCB-001 or ABC123"
                required
              />
            </div>

            {/* Work Description */}
            <div className="mt-6">
              <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                <span className="text-red-500 mr-1">*</span>
                📝 Work Description
              </label>
              <textarea
                value={formData.description || ''}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-3 focus:ring-orange-300 focus:border-orange-500 transition-all duration-200 bg-gray-50 hover:bg-white shadow-sm resize-none"
                placeholder="Describe the work done (excavation, leveling, foundation digging, etc.)"
                rows="4"
                required
              />
            </div>
          </>
        );

      case 'diesel':
        return (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Site Name</label>
                <select
                  value={formData.siteName || ''}
                  onChange={(e) => setFormData({...formData, siteName: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500"
                  required
                >
                  <option value="">Select Site</option>
                  {sites.slice(1).map((site) => (
                    <option key={site.id} value={site.name}>{site.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Supplier</label>
                <input
                  type="text"
                  value={formData.supplier || ''}
                  onChange={(e) => setFormData({...formData, supplier: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500"
                  placeholder="Fuel supplier name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Quantity</label>
                <input
                  type="text"
                  value={formData.quantity || ''}
                  onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500"
                  placeholder="e.g., 200 liters"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Rate per Liter</label>
                <input
                  type="number"
                  value={formData.rate || ''}
                  onChange={(e) => setFormData({...formData, rate: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500"
                  placeholder="Price per liter"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Total Amount</label>
                <input
                  type="number"
                  value={formData.amount || ''}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500"
                  placeholder="Total cost"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Bill Number</label>
                <input
                  type="text"
                  value={formData.billNumber || ''}
                  onChange={(e) => setFormData({...formData, billNumber: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500"
                  placeholder="Invoice/bill number"
                  required
                />
              </div>
            </div>
          </>
        );

      case 'labor':
        return (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Site Name</label>
                <select
                  value={formData.siteName || ''}
                  onChange={(e) => setFormData({...formData, siteName: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  required
                >
                  <option value="">Select Site</option>
                  {sites.slice(1).map((site) => (
                    <option key={site.id} value={site.name}>{site.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Worker/Contractor Name</label>
                <input
                  type="text"
                  value={formData.workerName || ''}
                  onChange={(e) => setFormData({...formData, workerName: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  placeholder="Worker or contractor name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Work Type</label>
                <select
                  value={formData.workType || ''}
                  onChange={(e) => setFormData({...formData, workType: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  required
                >
                  <option value="">Select work type</option>
                  <option value="Leveling">Leveling</option>
                  <option value="Road Work">Road Work</option>
                  <option value="Drainage">Drainage</option>
                  <option value="Compound Wall">Compound Wall</option>
                  <option value="Foundation">Foundation</option>
                  <option value="General Labor">General Labor</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Number of Workers</label>
                <input
                  type="number"
                  value={formData.workerCount || ''}
                  onChange={(e) => setFormData({...formData, workerCount: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  placeholder="Number of workers"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Days Worked</label>
                <input
                  type="number"
                  value={formData.days || ''}
                  onChange={(e) => setFormData({...formData, days: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  placeholder="Number of days"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Total Amount</label>
                <input
                  type="number"
                  value={formData.amount || ''}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  placeholder="Total salary/payment"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Bill/Invoice Number</label>
                <input
                  type="text"
                  value={formData.billNumber || ''}
                  onChange={(e) => setFormData({...formData, billNumber: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  placeholder="e.g., PAY-001 or receipt number"
                />
              </div>
            </div>
          </>
        );

      case 'material':
        return (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Site Name</label>
                <select
                  value={formData.siteName || ''}
                  onChange={(e) => setFormData({...formData, siteName: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select Site</option>
                  {sites.slice(1).map((site) => (
                    <option key={site.id} value={site.name}>{site.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Material Type</label>
                <select
                  value={formData.materialType || ''}
                  onChange={(e) => setFormData({...formData, materialType: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select material</option>
                  <option value="Sand">Sand</option>
                  <option value="Gravel">Gravel</option>
                  <option value="Cement">Cement</option>
                  <option value="Steel">Steel</option>
                  <option value="Bricks">Bricks</option>
                  <option value="Transport">Transport Only</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Supplier</label>
                <input
                  type="text"
                  value={formData.supplier || ''}
                  onChange={(e) => setFormData({...formData, supplier: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Supplier name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Quantity</label>
                <input
                  type="text"
                  value={formData.quantity || ''}
                  onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., 10 tons, 500 bags"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Transport Cost</label>
                <input
                  type="number"
                  value={formData.transportCost || ''}
                  onChange={(e) => setFormData({...formData, transportCost: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Transportation charges"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Total Amount</label>
                <input
                  type="number"
                  value={formData.amount || ''}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Total cost including transport"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Invoice/Bill Number</label>
                <input
                  type="text"
                  value={formData.billNumber || ''}
                  onChange={(e) => setFormData({...formData, billNumber: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., INV-001 or supplier bill number"
                />
              </div>
            </div>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">📋 Expense Tracker</h2>
        <p className="text-gray-600">Track all development work expenses - JCB, Diesel, Labor, Material costs</p>
      </div>

      {/* Expense Type Tabs */}
      <div className="flex space-x-2 mb-6 overflow-x-auto pb-2">
        {expenseTypes.map((type) => (
          <button
            key={type.id}
            onClick={() => setActiveExpenseType(type.id)}
            className={`flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 whitespace-nowrap ${
              activeExpenseType === type.id
                ? `bg-gradient-to-r ${getColorClasses(type.color).split(' ')[0]} ${getColorClasses(type.color).split(' ')[1]} text-white shadow-lg`
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {type.icon}
            <div>
              <div>{type.label}</div>
              <div className="text-xs opacity-75">{type.description}</div>
            </div>
          </button>
        ))}
      </div>

      {/* Filters and Actions */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search expenses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={selectedSite}
            onChange={(e) => setSelectedSite(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            {sites.map((site) => (
              <option key={site.id} value={site.id}>{site.name}</option>
            ))}
          </select>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-200"
        >
          <Plus size={20} />
          <span>Add Expense</span>
        </button>
      </div>

      {/* Expenses List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {expenses.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Site</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {expenses.map((expense) => (
                  <tr key={expense.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {expense.siteName}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {expense.description}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-green-600">
                      ₹{expense.amount?.toLocaleString('en-IN')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(expense.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button className="text-blue-600 hover:text-blue-900">
                          <Edit size={16} />
                        </button>
                        <button 
                          onClick={() => handleDeleteExpense(expense._id)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete expense"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="mb-4">
              {expenseTypes.find(type => type.id === activeExpenseType)?.icon}
            </div>
            <p className="text-gray-500 mb-4">No {expenseTypes.find(type => type.id === activeExpenseType)?.label.toLowerCase()} expenses recorded yet</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Add First Expense
            </button>
          </div>
        )}
      </div>

      {/* Add Expense Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl transform transition-all duration-300 animate-slideUp">
            {/* Modal Header */}
            <div className={`relative p-6 bg-gradient-to-r ${
              activeExpenseType === 'jcb' ? 'from-orange-500 to-red-600' :
              activeExpenseType === 'diesel' ? 'from-yellow-500 to-orange-600' :
              activeExpenseType === 'labor' ? 'from-green-500 to-emerald-600' :
              'from-blue-500 to-cyan-600'
            } text-white`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                    {activeExpenseType === 'jcb' ? <Truck size={28} className="text-white" /> :
                     activeExpenseType === 'diesel' ? <Fuel size={28} className="text-white" /> :
                     activeExpenseType === 'labor' ? <Users size={28} className="text-white" /> :
                     <Package size={28} className="text-white" />}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold">
                      {activeExpenseType === 'jcb' ? '🚜' :
                       activeExpenseType === 'diesel' ? '⛽' :
                       activeExpenseType === 'labor' ? '👷' : '📦'} Add {expenseTypes.find(type => type.id === activeExpenseType)?.label}
                    </h3>
                    <p className={`${
                      activeExpenseType === 'jcb' ? 'text-orange-100' :
                      activeExpenseType === 'diesel' ? 'text-yellow-100' :
                      activeExpenseType === 'labor' ? 'text-green-100' :
                      'text-blue-100'
                    } text-sm mt-1`}>
                      {expenseTypes.find(type => type.id === activeExpenseType)?.description}
                    </p>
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
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
              {renderExpenseForm()}
              
              {/* Summary Card */}
              {formData.amount > 0 && (
                <div className={`mt-6 p-4 bg-gradient-to-r ${
                  activeExpenseType === 'jcb' ? 'from-orange-50 to-red-50 border-orange-200' :
                  activeExpenseType === 'diesel' ? 'from-yellow-50 to-orange-50 border-yellow-200' :
                  activeExpenseType === 'labor' ? 'from-green-50 to-emerald-50 border-green-200' :
                  'from-blue-50 to-cyan-50 border-blue-200'
                } border-2 rounded-xl`}>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                    <DollarSign size={16} className="mr-2" />
                    Expense Summary
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-gray-600">Site</p>
                      <p className="font-semibold text-gray-800 truncate">{formData.siteName || 'Not selected'}</p>
                    </div>
                    {activeExpenseType === 'jcb' && (
                      <>
                        <div>
                          <p className="text-xs text-gray-600">Operator</p>
                          <p className="font-semibold text-gray-800">{formData.operatorName || '-'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Hours × Rate</p>
                          <p className="font-semibold text-gray-800">{formData.hours || 0} × ₹{formData.rate || 0}</p>
                        </div>
                      </>
                    )}
                    <div>
                      <p className="text-xs text-gray-600">Total Amount</p>
                      <p className={`font-bold text-lg ${
                        activeExpenseType === 'jcb' ? 'text-orange-600' :
                        activeExpenseType === 'diesel' ? 'text-yellow-600' :
                        activeExpenseType === 'labor' ? 'text-green-600' :
                        'text-blue-600'
                      }`}>₹{new Intl.NumberFormat('en-IN').format(formData.amount)}</p>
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
                  className={`flex-1 px-6 py-3.5 bg-gradient-to-r ${
                    activeExpenseType === 'jcb' ? 'from-orange-600 to-red-600' :
                    activeExpenseType === 'diesel' ? 'from-yellow-600 to-orange-600' :
                    activeExpenseType === 'labor' ? 'from-green-600 to-emerald-600' :
                    'from-blue-600 to-cyan-600'
                  } text-white rounded-xl hover:shadow-xl transform hover:scale-105 transition-all duration-200 font-semibold flex items-center justify-center space-x-2`}
                >
                  <Save size={20} />
                  <span>💾 Save Expense</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpenseTracker;