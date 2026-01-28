import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Plus, MapPin, Users, Calendar, TrendingUp, Edit2, Trash2, Camera, X } from 'lucide-react';

const EmployeeModule = () => {
  const { user } = useAuth();
  const employeeId = user?._id || user?.id || 'me';
  const { t } = useLanguage();

  const [checkingIn, setCheckingIn] = useState(false);
  const [lastCheckIn, setLastCheckIn] = useState(null);
  const [message, setMessage] = useState(null);
  const [topPerformers, setTopPerformers] = useState([]);
  
  // Employee management state
  const [employees, setEmployees] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [loading, setLoading] = useState(false);

  // Toggle states for sections
  const [showSalaryCalculatorModal, setShowSalaryCalculatorModal] = useState(false);
  const [showTopPerformersModal, setShowTopPerformersModal] = useState(false);

  // Employee form state
  const [employeeForm, setEmployeeForm] = useState({
    employeeName: '',
    photo: '',
    role: '',
    department: '',
    salary: '',
    monthlyPerformance: '',
    phoneNumber: '',
    email: '',
    joiningDate: '',
    address: ''
  });

  // Salary calc state
  const [baseSalary, setBaseSalary] = useState(30000);
  const [workingDays, setWorkingDays] = useState(26);
  const [attendanceDays, setAttendanceDays] = useState(22);
  const [performanceScore, setPerformanceScore] = useState(3); // 0-5
  const [calculatedSalary, setCalculatedSalary] = useState(null);

  useEffect(() => {
    fetchTopPerformers();
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      console.log('🔄 Fetching employees from backend...');
      const res = await fetch('https://property-backend-new.onrender.com/api/employees', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        console.log('✅ Employees fetched:', data.length, 'employees');
        console.log('📋 Employee data:', data);
        setEmployees(data || []);
      } else {
        console.error('❌ Failed to fetch employees:', res.status, res.statusText);
      }
    } catch (err) {
      console.error('❌ Network error fetching employees:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchTopPerformers = async () => {
    try {
      const res = await fetch('https://property-backend-new.onrender.com/api/employees/top-performers', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (!res.ok) return;
      const data = await res.json();
      setTopPerformers(data || []);
    } catch (err) {
      // ignore - backend might not exist yet in this workspace
    }
  };

  const doCheckIn = () => {
    if (!('geolocation' in navigator)) {
      setMessage('Geolocation is not available on this device.');
      return;
    }

    setCheckingIn(true);
    setMessage(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        const payload = {
          employeeId,
          lat: latitude,
          lng: longitude,
          accuracy,
          deviceInfo: navigator.userAgent,
          timestamp: new Date().toISOString()
        };

        try {
          const res = await fetch(`https://property-backend-new.onrender.com/api/employees/${employeeId}/attendance`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(payload)
          });

          if (!res.ok) {
            const txt = await res.text();
            setMessage('Failed to check-in: ' + (txt || res.statusText));
          } else {
            const saved = await res.json();
            setLastCheckIn(saved);
            setMessage('Check-in saved successfully');
          }
        } catch (err) {
          setMessage('Network error while saving check-in');
        } finally {
          setCheckingIn(false);
        }
      },
      (err) => {
        setCheckingIn(false);
        setMessage('Unable to get location: ' + err.message);
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };

  const calculateSalary = () => {
    const attendanceFactor = Math.max(0, Math.min(1, attendanceDays / workingDays));
    const performanceBonus = performanceScore * 1000; // simple rule
    const salary = Math.round(baseSalary * attendanceFactor + performanceBonus);
    setCalculatedSalary(salary);
  };

  const resetEmployeeForm = () => {
    setEmployeeForm({
      employeeName: '',
      photo: '',
      role: '',
      department: '',
      salary: '',
      monthlyPerformance: '',
      phoneNumber: '',
      email: '',
      joiningDate: '',
      address: ''
    });
    setEditingEmployee(null);
  };

  const handleAddEmployee = () => {
    resetEmployeeForm();
    setShowAddModal(true);
  };

  const handleEditEmployee = (employee) => {
    setEmployeeForm({
      employeeName: employee.employeeName || '',
      photo: employee.photo || '',
      role: employee.role || '',
      department: employee.department || '',
      salary: employee.salary || '',
      monthlyPerformance: employee.monthlyPerformance || '',
      phoneNumber: employee.phoneNumber || '',
      email: employee.email || '',
      joiningDate: employee.joiningDate ? employee.joiningDate.split('T')[0] : '',
      address: employee.address || ''
    });
    setEditingEmployee(employee);
    setShowAddModal(true);
  };

  const handleFormChange = (field, value) => {
    setEmployeeForm(prev => ({ ...prev, [field]: value }));
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setEmployeeForm(prev => ({ ...prev, photo: e.target.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitEmployee = async (e) => {
    e.preventDefault();
    if (!employeeForm.employeeName.trim()) {
      setMessage('Employee name is required');
      return;
    }

    try {
      setLoading(true);
      const url = editingEmployee ? `https://property-backend-new.onrender.com/api/employees/${editingEmployee._id}` : 'https://property-backend-new.onrender.com/api/employees';
      const method = editingEmployee ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(employeeForm)
      });

      if (res.ok) {
        const savedEmployee = await res.json();
        console.log('✅ Employee saved successfully:', savedEmployee.employeeName);
        setMessage(editingEmployee ? 'Employee updated successfully' : 'Employee added successfully');
        setShowAddModal(false);
        resetEmployeeForm();
        console.log('🔄 Refreshing employee list...');
        await fetchEmployees(); // Refresh list
        console.log('✅ Employee list refreshed');
      } else {
        const errorText = await res.text();
        setMessage('Failed to save employee: ' + errorText);
      }
    } catch (err) {
      setMessage('Network error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEmployee = async (employeeToDelete) => {
    if (!window.confirm(`Are you sure you want to delete ${employeeToDelete.employeeName}?`)) {
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`https://property-backend-new.onrender.com/api/employees/${employeeToDelete._id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (res.ok) {
        setMessage('Employee deleted successfully');
        fetchEmployees(); // Refresh list
      } else {
        setMessage('Failed to delete employee');
      }
    } catch (err) {
      setMessage('Network error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t('employeeModule')}</h1>
        <div className="flex items-center space-x-3">
          {/* Action Buttons */}
          <button
            onClick={() => setShowTopPerformersModal(true)}
            className="flex items-center px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transform hover:scale-105 transition-all duration-200 shadow-md"
          >
            <TrendingUp className="h-4 w-4 mr-2" />
            <span className="font-medium">{t('topPerformers')}</span>
          </button>
          
          <button
            onClick={() => setShowSalaryCalculatorModal(true)}
            className="flex items-center px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transform hover:scale-105 transition-all duration-200 shadow-md"
          >
            <Calendar className="h-4 w-4 mr-2" />
            <span className="font-medium">{t('salaryCalculator')}</span>
          </button>

          {/* Add Employee Button */}
          <button
            onClick={handleAddEmployee}
            className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors shadow-md"
          >
            <Plus className="h-5 w-5 mr-2" />
            {t('addEmployee')}
          </button>
        </div>
      </div>

      {/* GPS Attendance Section */}
      <section className="bg-white p-6 rounded-lg shadow-sm">
        <h2 className="text-lg font-medium mb-3 flex items-center">
          <MapPin className="h-5 w-5 mr-2" />
          {t('attendanceGps')}
        </h2>
        <p className="text-sm text-gray-600 mb-4">{t('attendanceDesc')}</p>

        <div className="flex items-center space-x-3">
          <button
            className="px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700 disabled:opacity-60"
            onClick={doCheckIn}
            disabled={checkingIn}
          >
            {checkingIn ? t('checkingIn') : t('checkInNow')}
          </button>
          <button
            className="px-3 py-2 border rounded text-sm"
            onClick={() => fetchTopPerformers()}
          >
            {t('refreshTopPerformers')}
          </button>
        </div>

        {lastCheckIn && (
          <div className="mt-4 p-3 bg-gray-50 rounded">
            <div className="text-sm text-gray-800">{t('lastCheckIn')}:</div>
            <div className="text-xs text-gray-600">Latitude: {lastCheckIn.lat}</div>
            <div className="text-xs text-gray-600">Longitude: {lastCheckIn.lng}</div>
            <div className="text-xs text-gray-600">Accuracy: {lastCheckIn.accuracy}m</div>
            <div className="text-xs text-gray-600">At: {new Date(lastCheckIn.timestamp || lastCheckIn.createdAt || Date.now()).toLocaleString()}</div>
          </div>
        )}
      </section>

      {/* Top Performers Modal */}
      {showTopPerformersModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto backdrop-blur-sm">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20">
            {/* Backdrop */}
            <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" 
                 onClick={() => setShowTopPerformersModal(false)}></div>

            {/* Modal */}
            <div className="relative bg-white rounded-2xl shadow-2xl transform transition-all max-w-2xl w-full">
              {/* Header */}
              <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4 rounded-t-2xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                      <TrendingUp className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">{t('topPerformers')}</h3>
                        <p className="text-blue-100 text-sm">{t('noTopPerformers')}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowTopPerformersModal(false)}
                    className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center hover:bg-opacity-30 transition-colors"
                  >
                    <X className="h-4 w-4 text-white" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                {topPerformers.length === 0 ? (
                  <div className="text-center py-8">
                    <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">{t('noTopPerformers')}</p>
                    <button
                      onClick={() => fetchTopPerformers()}
                      className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      {t('refreshData')}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {topPerformers.map((p, idx) => (
                      <div key={idx} className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-100">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                              {idx + 1}
                            </div>
                            <div>
                              <div className="font-semibold text-gray-900">{p.name}</div>
                              <div className="text-sm text-gray-600">{p.department} • {p.role}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-lg text-blue-600">⭐ {p.score}</div>
                            <div className="text-xs text-gray-500">{p.tasksCompleted} tasks completed</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Salary Calculator Modal */}
      {showSalaryCalculatorModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto backdrop-blur-sm">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20">
            {/* Backdrop */}
            <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" 
                 onClick={() => setShowSalaryCalculatorModal(false)}></div>

            {/* Modal */}
            <div className="relative bg-white rounded-2xl shadow-2xl transform transition-all max-w-2xl w-full">
              {/* Header */}
              <div className="sticky top-0 bg-gradient-to-r from-green-600 to-blue-600 px-6 py-4 rounded-t-2xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                      <Calendar className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">{t('salaryCalculatorTitle')}</h3>
                      <p className="text-green-100 text-sm">Calculate estimated monthly salary</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSalaryCalculatorModal(false)}
                    className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center hover:bg-opacity-30 transition-colors"
                  >
                    <X className="h-4 w-4 text-white" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">💰 Base Salary</label>
                    <input 
                      type="number" 
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors" 
                      value={baseSalary} 
                      onChange={(e) => setBaseSalary(Number(e.target.value))} 
                      placeholder="Enter base salary"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">📅 Working Days</label>
                    <input 
                      type="number" 
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors" 
                      value={workingDays} 
                      onChange={(e) => setWorkingDays(Number(e.target.value))} 
                      placeholder="Total working days"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">✅ Attendance Days</label>
                    <input 
                      type="number" 
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors" 
                      value={attendanceDays} 
                      onChange={(e) => setAttendanceDays(Number(e.target.value))} 
                      placeholder="Days present"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">⭐ Performance Score (0-5)</label>
                    <input 
                      type="number" 
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors" 
                      value={performanceScore} 
                      onChange={(e) => setPerformanceScore(Number(e.target.value))} 
                      min={0} 
                      max={5} 
                      placeholder="0-5 rating"
                    />
                  </div>
                </div>

                <div className="mt-6 flex flex-col items-center space-y-4">
                  <button 
                    className="w-full px-6 py-3 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg hover:from-green-700 hover:to-blue-700 transition-all duration-200 font-medium shadow-lg" 
                    onClick={calculateSalary}
                  >
                    🧮 Calculate Salary
                  </button>
                  
                  {calculatedSalary !== null && (
                    <div className="w-full p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200">
                      <div className="text-center">
                        <p className="text-sm text-gray-600 mb-1">Estimated Monthly Salary</p>
                        <p className="text-3xl font-bold text-green-600">₹{calculatedSalary.toLocaleString()}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Employee List */}
      <section className="bg-white p-6 rounded-lg shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium flex items-center">
            <Users className="h-5 w-5 mr-2" />
            Employee Directory ({employees.length})
          </h2>
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-500">Loading employees...</div>
        ) : employees.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            {t('noEmployeesFound')}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">EMPLOYEE DETAILS</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">ROLE/DEPARTMENT</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">CONTACT INFO</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">PERFORMANCE</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">SALARY</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">STATUS</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((employee, index) => (
                  <tr key={employee._id} className={`border-b hover:bg-gray-50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-gray-25'}`}>
                    {/* Employee Details */}
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-3">
                        {employee.photo ? (
                          <img 
                            src={employee.photo} 
                            alt={employee.employeeName}
                            className="w-12 h-12 rounded-full object-cover border-2 border-blue-100"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full flex items-center justify-center">
                            <Users className="h-6 w-6 text-white" />
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-gray-900">{employee.employeeName}</p>
                          <p className="text-sm text-gray-500">
                            {employee.joiningDate 
                              ? `Joined: ${new Date(employee.joiningDate).toLocaleDateString()}`
                              : 'No joining date'
                            }
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Role/Department */}
                    <td className="py-4 px-4">
                      <div>
                        <p className="font-medium text-gray-900">{employee.role || 'Not Assigned'}</p>
                        <p className="text-sm text-gray-600">{employee.department || 'No Department'}</p>
                      </div>
                    </td>

                    {/* Contact Info */}
                    <td className="py-4 px-4">
                      <div className="space-y-1">
                        {employee.phoneNumber && (
                          <p className="text-sm text-gray-900">📞 {employee.phoneNumber}</p>
                        )}
                        {employee.email && (
                          <p className="text-sm text-gray-600">📧 {employee.email}</p>
                        )}
                        {employee.address && (
                          <p className="text-sm text-gray-500">📍 {employee.address.substring(0, 30)}{employee.address.length > 30 ? '...' : ''}</p>
                        )}
                      </div>
                    </td>

                    {/* Performance */}
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center space-x-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <span 
                              key={star}
                              className={`text-sm ${star <= (employee.monthlyPerformance || 0) 
                                ? 'text-yellow-400' 
                                : 'text-gray-200'
                              }`}
                            >
                              ⭐
                            </span>
                          ))}
                        </div>
                        <span className="text-sm font-medium text-gray-700">
                          {employee.monthlyPerformance || 'N/A'}/5
                        </span>
                      </div>
                    </td>

                    {/* Salary */}
                    <td className="py-4 px-4">
                      <div>
                        <p className="font-semibold text-green-600">₹{employee.salary || 'N/A'}</p>
                        <p className="text-sm text-gray-500">Monthly</p>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Active
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEditEmployee(employee)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit Employee"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteEmployee(employee)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete Employee"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Add/Edit Employee Modal - Improved Design */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto backdrop-blur-sm">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20">
            {/* Backdrop */}
            <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" 
                 onClick={() => setShowAddModal(false)}></div>

            {/* Modal */}
            <div className="relative bg-white rounded-2xl shadow-2xl transform transition-all max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              {/* Header */}
              <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4 rounded-t-2xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                      <Users className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">
                        {editingEmployee ? 'Edit Employee' : 'Add New Employee'}
                      </h3>
                      <p className="text-blue-100 text-sm">
                        {editingEmployee ? 'Update employee information' : 'Fill in the details to add a new team member'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center hover:bg-opacity-30 transition-colors"
                  >
                    <X className="h-4 w-4 text-white" />
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmitEmployee} className="p-6 space-y-6">
                {/* Photo Upload Section */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">Employee Photo</label>
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      {employeeForm.photo ? (
                        <img 
                          src={employeeForm.photo} 
                          alt="Employee Preview" 
                          className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-lg"
                        />
                      ) : (
                        <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full flex items-center justify-center shadow-lg">
                          <Camera className="h-8 w-8 text-white" />
                        </div>
                      )}
                      <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                        <Camera className="h-3 w-3 text-white" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-colors"
                      />
                      <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 2MB</p>
                    </div>
                  </div>
                </div>

                {/* Personal Information */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
                    Personal Information
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Employee Name */}
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Employee Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={employeeForm.employeeName}
                        onChange={(e) => handleFormChange('employeeName', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                        placeholder="Enter full name"
                      />
                    </div>

                    {/* Phone Number */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                      <input
                        type="tel"
                        value={employeeForm.phoneNumber}
                        onChange={(e) => handleFormChange('phoneNumber', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                        placeholder="+91 9876543210"
                      />
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                      <input
                        type="email"
                        value={employeeForm.email}
                        onChange={(e) => handleFormChange('email', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                        placeholder="employee@company.com"
                      />
                    </div>

                    {/* Joining Date */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Joining Date</label>
                      <input
                        type="date"
                        value={employeeForm.joiningDate}
                        onChange={(e) => handleFormChange('joiningDate', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                      />
                    </div>

                    {/* Address */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                      <textarea
                        value={employeeForm.address}
                        onChange={(e) => handleFormChange('address', e.target.value)}
                        rows="3"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors resize-none"
                        placeholder="Enter complete address"
                      />
                    </div>
                  </div>
                </div>

                {/* Professional Information */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
                    Professional Information
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Role */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                      <select
                        value={employeeForm.role}
                        onChange={(e) => handleFormChange('role', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                      >
                        <option value="">Select Role</option>
                        <option value="Manager">👨‍💼 Manager</option>
                        <option value="Sales Executive">💼 Sales Executive</option>
                        <option value="Marketing Executive">📢 Marketing Executive</option>
                        <option value="Accountant">💰 Accountant</option>
                        <option value="Admin">⚙️ Admin</option>
                        <option value="Field Agent">🏃 Field Agent</option>
                        <option value="Customer Support">🎧 Customer Support</option>
                      </select>
                    </div>

                    {/* Department */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
                      <select
                        value={employeeForm.department}
                        onChange={(e) => handleFormChange('department', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                      >
                        <option value="">Select Department</option>
                        <option value="Sales">🛒 Sales</option>
                        <option value="Marketing">📊 Marketing</option>
                        <option value="Finance">💳 Finance</option>
                        <option value="Operations">⚙️ Operations</option>
                        <option value="HR">👥 HR</option>
                        <option value="IT">💻 IT</option>
                      </select>
                    </div>

                    {/* Salary */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Monthly Salary (₹)</label>
                      <div className="relative">
                        <span className="absolute left-3 top-3 text-gray-500">₹</span>
                        <input
                          type="number"
                          value={employeeForm.salary}
                          onChange={(e) => handleFormChange('salary', e.target.value)}
                          className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                          placeholder="30,000"
                        />
                      </div>
                    </div>

                    {/* Monthly Performance */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Monthly Performance</label>
                      <select
                        value={employeeForm.monthlyPerformance}
                        onChange={(e) => handleFormChange('monthlyPerformance', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                      >
                        <option value="">Select Performance</option>
                        <option value="1">⭐ 1 - Poor</option>
                        <option value="2">⭐⭐ 2 - Below Average</option>
                        <option value="3">⭐⭐⭐ 3 - Average</option>
                        <option value="4">⭐⭐⭐⭐ 4 - Good</option>
                        <option value="5">⭐⭐⭐⭐⭐ 5 - Excellent</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Form Actions */}
                <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 font-medium shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    {loading ? (
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Saving...</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2">
                        <Plus className="h-4 w-4" />
                        <span>{editingEmployee ? t('updateEmployee') : t('addEmployee')}</span>
                      </div>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeModule;
