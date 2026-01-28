import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Plus, Search, Eye, Edit, Trash2, Download, Bell, MessageCircle, Mail, Share2, Send, X, User, Calendar, CheckCircle } from 'lucide-react';

const Reminders = () => {
  const { t } = useLanguage();
  // State management
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedReminder, setSelectedReminder] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  // Confirmation modal state
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmTargetId, setConfirmTargetId] = useState(null);
  const [confirmMessage, setConfirmMessage] = useState('Are you sure?');
  
  // Filter and search states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('Pending');
  const [categoryFilter, setCategoryFilter] = useState('Advance Received');
  const [transactionTypeFilter, setTransactionTypeFilter] = useState('Advance In');
  
  // Form data
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    reminderDate: '',
    reminderTime: '10:00',
    dueDate: '',
    transactionId: '',
    transactionType: 'Follow Up',
    category: 'Other',
    amount: 0,
    notes: '',
    autoReminder: true,
    status: 'Pending',
    priority: 'Medium'
  });

  // Filter options
  const statusOptions = ['Pending', 'Reminded', 'Completed', 'Overdue', 'Cancelled'];
  const categoryOptions = ['Advance Received', 'Advance Given', 'Plot Deal', 'Commission', 'Document', 'Follow Up', 'Other'];
  const transactionTypeOptions = ['Advance In', 'Advance Out', 'Plot Sale', 'Agent Commission', 'Payment Due', 'Document Collection', 'Follow Up'];

  // Fetch reminders
  const fetchReminders = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams({
        search: searchTerm,
        status: statusFilter,
        category: categoryFilter,
        transactionType: transactionTypeFilter
      });
      
      const response = await fetch(`https://property-backend-new.onrender.com/api/reminders?${params}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        setReminders(data.reminders || []);
        console.log('✅ Reminders loaded:', data.reminders?.length || 0);
      } else {
        throw new Error(data.message || 'Failed to fetch reminders');
      }
    } catch (err) {
      console.error('❌ Error fetching reminders:', err);
      setError(err.message);
      setReminders([]);
      // Don't show alert for network errors, just log them
    } finally {
      setLoading(false);
    }
  };

  const performDeleteConfirm = async () => {
    if (!confirmTargetId) return;
    try {
      const response = await fetch(`https://property-backend-new.onrender.com/api/reminders/${confirmTargetId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setShowConfirm(false);
        setConfirmTargetId(null);
        await fetchReminders();
      } else {
        alert('❌ Error: ' + data.message);
      }
    } catch (err) {
      alert('❌ Error: ' + err.message);
      console.error('Error deleting reminder:', err);
    }
  };

  const cancelConfirm = () => {
    setShowConfirm(false);
    setConfirmTargetId(null);
  };

  // WhatsApp Share Function
  const shareViaWhatsApp = (reminder) => {
    const message = `🔔 *Reminder Alert*\n\n` +
      `📝 *Title:* ${reminder.title}\n` +
      `📅 *Date:* ${new Date(reminder.reminderDate).toLocaleDateString('en-IN')}\n` +
      `⏰ *Time:* ${reminder.reminderTime}\n` +
      `📋 *Description:* ${reminder.description}\n` +
      `🏷️ *Category:* ${reminder.category}\n` +
      `⚡ *Priority:* ${reminder.priority}\n\n` +
      `💼 *From: Somaning Properties*\n` +
      `📍 Jat, Maharashtra`;
    
    const whatsappURL = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappURL, '_blank');
  };

  // Email Share Function
  const shareViaEmail = (reminder) => {
    const subject = `Reminder: ${reminder.title}`;
    const body = `Dear Sir/Madam,

This is a reminder notification from Somaning Properties.

Reminder Details:
- Title: ${reminder.title}
- Date: ${new Date(reminder.reminderDate).toLocaleDateString('en-IN')}
- Time: ${reminder.reminderTime}
- Description: ${reminder.description}
- Category: ${reminder.category}
- Priority: ${reminder.priority}

Please take necessary action.

Best regards,
Somaning Properties
Jat, Maharashtra
Phone: +91-XXXXXXXXXX`;

    const mailtoURL = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailtoURL);
  };

  // Load reminders on component mount
  useEffect(() => {
    // Test backend connectivity first
    const testBackend = async () => {
      try {
        const response = await fetch('https://property-backend-new.onrender.com/api/test', {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        const data = await response.json();
        console.log('🔗 Backend connection test:', data);
      } catch (err) {
        console.error('❌ Backend connection failed:', err);
      }
    };
    
    const loadInitialData = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch('https://property-backend-new.onrender.com/api/reminders', {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.success) {
          setReminders(data.reminders || []);
          console.log('✅ Initial reminders loaded:', data.reminders?.length || 0);
        } else {
          throw new Error(data.message || 'Failed to fetch reminders');
        }
      } catch (err) {
        console.error('❌ Error loading initial reminders:', err);
        setError(err.message);
        setReminders([]);
      } finally {
        setLoading(false);
      }
    };
    
    testBackend();
    loadInitialData();
  }, []); // Only run on mount

  // Load reminders when filters change
  useEffect(() => {
    let timeoutId;
    const debouncedFetch = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        // Re-implement fetch with current filter values
        const params = new URLSearchParams({
          search: searchTerm,
          status: statusFilter,
          category: categoryFilter,
          transactionType: transactionTypeFilter
        });
        
        fetch(`https://property-backend-new.onrender.com/api/reminders?${params}`)
          .then(response => {
            if (!response.ok) {
              throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
          })
          .then(data => {
            if (data.success) {
              setReminders(data.reminders || []);
              console.log('✅ Filtered reminders loaded:', data.reminders?.length || 0);
            } else {
              throw new Error(data.message || 'Failed to fetch reminders');
            }
          })
          .catch(err => {
            console.error('❌ Error fetching filtered reminders:', err);
            setError(err.message);
            setReminders([]);
          });
      }, 300); // Debounce by 300ms
    };
    
    // Only fetch if not initial load
    if (searchTerm || statusFilter !== 'Pending' || categoryFilter !== 'Advance Received' || transactionTypeFilter !== 'Advance In') {
      debouncedFetch();
    }
    
    return () => clearTimeout(timeoutId);
  }, [searchTerm, statusFilter, categoryFilter, transactionTypeFilter]);

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const isEditFlow = isEditing && selectedReminder?.id;
      const url = isEditFlow 
        ? `https://property-backend-new.onrender.com/api/reminders/${selectedReminder.id}` 
        : 'https://property-backend-new.onrender.com/api/reminders';
      const method = isEditFlow ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (data.success) {
        await fetchReminders();
        resetForm();
        alert(isEditFlow ? '✅ Reminder updated successfully!' : '✅ Reminder created successfully!');
      } else {
        alert('❌ Error: ' + data.message);
      }
    } catch (err) {
      alert('❌ Error: ' + err.message);
      console.error('Error saving reminder:', err);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      customerName: '',
      customerPhone: '',
      customerEmail: '',
      reminderDate: '',
      reminderTime: '10:00',
      dueDate: '',
      transactionId: '',
      transactionType: 'Follow Up',
      category: 'Other',
      amount: 0,
      notes: '',
      autoReminder: true,
      status: 'Pending',
      priority: 'Medium'
    });
    setIsEditing(false);
    setSelectedReminder(null);
    setShowAddForm(false);
  };

  // View reminder
  const viewReminder = (reminder) => {
    setSelectedReminder(reminder);
    setShowViewModal(true);
  };

  // Edit reminder
  const editReminder = (reminder) => {
    setSelectedReminder(reminder);
    setIsEditing(true);
    setFormData({
      title: reminder.title || '',
      description: reminder.description || '',
      customerName: reminder.customerName || '',
      customerPhone: reminder.customerPhone || '',
      customerEmail: reminder.customerEmail || '',
      reminderDate: reminder.reminderDate ? new Date(reminder.reminderDate).toISOString().split('T')[0] : '',
      reminderTime: reminder.reminderTime || '10:00',
      dueDate: reminder.dueDate ? new Date(reminder.dueDate).toISOString().split('T')[0] : '',
      transactionId: reminder.transactionId || '',
      transactionType: reminder.transactionType || 'Follow Up',
      category: reminder.category || 'Other',
      amount: reminder.amount || 0,
      notes: reminder.notes || '',
      autoReminder: reminder.autoReminder !== false,
      status: reminder.status || 'Pending',
      priority: reminder.priority || 'Medium'
    });
    setShowAddForm(true);
  };

  // Delete reminder
  const deleteReminder = async (id) => {
    // Open styled confirmation modal instead of native confirm
    setConfirmTargetId(id);
    setConfirmMessage('Are you sure you want to delete this reminder?');
    setShowConfirm(true);
  };

  // Generate PDF reminder
  const generatePDF = (reminder) => {
    const printWindow = window.open('', '_blank');
    const pdfContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Reminder - ${reminder.title}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
          .content { margin: 20px 0; }
          .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #666; }
          .qr-code { text-align: center; margin: 20px 0; }
          .signature-section { margin-top: 40px; display: flex; justify-content: space-between; }
          .signature-box { border: 1px solid #ccc; padding: 20px; width: 200px; height: 80px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>🏘️ SOMANING KOLI - Property Suite</h2>
          <h3>📋 Transaction Reminder</h3>
        </div>
        
        <div class="content">
          <p><strong>Reminder ID:</strong> ${reminder.transactionId || reminder._id}</p>
          <p><strong>Title:</strong> ${reminder.title}</p>
          <p><strong>Customer:</strong> ${reminder.customerName}</p>
          <p><strong>Phone:</strong> ${reminder.customerPhone}</p>
          <p><strong>Category:</strong> ${reminder.category}</p>
          <p><strong>Transaction Type:</strong> ${reminder.transactionType}</p>
          <p><strong>Amount:</strong> ₹${reminder.amount || 0}</p>
          <p><strong>Due Date:</strong> ${new Date(reminder.dueDate).toLocaleDateString('en-IN')}</p>
          <p><strong>Description:</strong> ${reminder.description || 'N/A'}</p>
          <p><strong>Notes:</strong> ${reminder.notes || 'N/A'}</p>
        </div>
        
        <div class="qr-code">
          <p><strong>Verification Code:</strong> ${reminder.digitalSignature?.verificationCode || 'N/A'}</p>
          <div style="border: 1px solid #ccc; padding: 20px; display: inline-block;">
            📱 QR Code Here<br>
            <small>Scan to verify document</small>
          </div>
        </div>
        
        <div class="signature-section">
          <div class="signature-box">
            <p><strong>Sender Signature</strong></p>
          </div>
          <div class="signature-box">
            <p><strong>Receiver Signature</strong></p>
          </div>
        </div>
        
        <div class="footer">
          <p>Generated on: ${new Date().toLocaleString('en-IN')}</p>
          <p>SOMANING KOLI - Property Management System</p>
        </div>
      </body>
      </html>
    `;
    
    printWindow.document.write(pdfContent);
    printWindow.document.close();
    printWindow.print();
  };

  // Share via WhatsApp
  const shareWhatsApp = (reminder) => {
    try {
      // Enhanced WhatsApp message with better formatting
      const message = `🏘️ *SOMANING KOLI - Property Suite*
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📋 *REMINDER DETAILS*
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📌 *Title:* ${reminder.title}
👤 *Customer:* ${reminder.customerName}
💰 *Amount:* ₹${(reminder.amount || 0).toLocaleString('en-IN')}
📅 *Due Date:* ${new Date(reminder.dueDate).toLocaleDateString('en-IN')}
⏰ *Time:* ${reminder.reminderTime || '10:00 AM'}
📝 *Category:* ${reminder.category}
🔄 *Type:* ${reminder.transactionType}
📊 *Status:* ${reminder.status}

${reminder.description ? `📄 *Description:*\n${reminder.description}\n` : ''}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔐 *Verification Code:* ${reminder.digitalSignature?.verificationCode || 'PENDING'}
📱 *Generated on:* ${new Date().toLocaleDateString('en-IN')} at ${new Date().toLocaleTimeString('en-IN')}

Thank you for your business! 🙏
*SOMANING KOLI Property Management*`;
      
      // Enhanced phone number handling
      let phoneNumber = reminder.customerPhone || '';
      // Remove any non-digit characters except +
      phoneNumber = phoneNumber.replace(/[^\d+]/g, '');
      // Add country code if not present
      if (!phoneNumber.startsWith('+') && !phoneNumber.startsWith('91')) {
        phoneNumber = '+91' + phoneNumber;
      }
      
      if (!phoneNumber) {
        alert('❌ Customer phone number not available!');
        return;
      }
      
      const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, '_blank');
      
      // Success feedback
      alert('✅ WhatsApp opened successfully! Share the reminder with your customer.');
      
    } catch (error) {
      console.error('WhatsApp share error:', error);
      alert('❌ Failed to open WhatsApp. Please try again.');
    }
  };

  // Share via Email
  const shareEmail = (reminder) => {
    const subject = `Reminder: ${reminder.title} - SOMANING KOLI Property Suite`;
    const body = `Dear ${reminder.customerName},\n\nThis is a reminder regarding:\n\nTitle: ${reminder.title}\nCategory: ${reminder.category}\nTransaction Type: ${reminder.transactionType}\nAmount: ₹${reminder.amount || 0}\nDue Date: ${new Date(reminder.dueDate).toLocaleDateString('en-IN')}\n\nDescription: ${reminder.description || 'N/A'}\n\nVerification Code: ${reminder.digitalSignature?.verificationCode || 'N/A'}\n\nPlease contact us if you have any questions.\n\nBest regards,\nSOMANING KOLI\nProperty Management Team`;
    const mailtoUrl = `mailto:${reminder.customerEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
  };

  // Format date for display
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'text-yellow-600 bg-yellow-100';
      case 'Reminded': return 'text-blue-600 bg-blue-100';
      case 'Completed': return 'text-green-600 bg-green-100';
      case 'Overdue': return 'text-red-600 bg-red-100';
      case 'Cancelled': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64"><div className="text-lg">Loading reminders...</div></div>;
  if (error) return <div className="text-red-600 p-4">Error: {error}</div>;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Auto Reminder System</h1>
          <p className="text-gray-600">Manage transaction reminders and notifications</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="h-5 w-5 mr-2" />
          Add Reminder
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="h-5 w-5 absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search reminders..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {statusOptions.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {categoryOptions.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>

          {/* Transaction Type Filter */}
          <select
            value={transactionTypeFilter}
            onChange={(e) => setTransactionTypeFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {transactionTypeOptions.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Reminders Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {reminders.map((reminder) => (
                <tr key={reminder._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{reminder.title}</div>
                    <div className="text-sm text-gray-500">{reminder.transactionType}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{reminder.customerName}</div>
                    <div className="text-sm text-gray-500">{reminder.customerPhone}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                      {reminder.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ₹{reminder.amount || 0}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatDate(reminder.dueDate)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(reminder.status)}`}>
                      {reminder.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => viewReminder(reminder)}
                        className="text-green-600 hover:text-green-900 p-1 hover:bg-green-50 rounded"
                        title="View"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => generatePDF(reminder)}
                        className="text-blue-600 hover:text-blue-900 p-1 hover:bg-blue-50 rounded"
                        title="Download PDF"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => shareWhatsApp(reminder)}
                        className="text-green-600 hover:text-green-900 p-1 hover:bg-green-50 rounded"
                        title="Share WhatsApp"
                      >
                        <MessageCircle className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => shareEmail(reminder)}
                        className="text-purple-600 hover:text-purple-900 p-1 hover:bg-purple-50 rounded"
                        title="Share Email"
                      >
                        <Mail className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => editReminder(reminder)}
                        className="text-indigo-600 hover:text-indigo-900 p-1 hover:bg-indigo-50 rounded"
                        title="Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => deleteReminder(reminder._id)}
                        className="text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {loading && (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-500">Loading reminders...</p>
            </div>
          )}
          
          {!loading && error && (
            <div className="text-center py-8">
              <div className="bg-red-50 text-red-600 rounded-full p-3 w-12 h-12 mx-auto mb-4 flex items-center justify-center">
                ❌
              </div>
              <p className="text-red-600 font-medium">Failed to load reminders</p>
              <p className="text-gray-500 text-sm mt-1">{error}</p>
              <button 
                onClick={fetchReminders}
                className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
              >
                Try Again
              </button>
            </div>
          )}
          
          {!loading && !error && reminders.length === 0 && (
            <div className="text-center py-8">
              <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No reminders found</p>
              <p className="text-gray-400 text-sm mt-1">Create your first reminder to get started</p>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Reminder Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[95vh] overflow-hidden">
            {/* Header */}
            <div className="relative bg-gradient-to-r from-orange-600 to-orange-700 px-6 py-6 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="bg-white bg-opacity-20 p-2 rounded-lg">
                    <Bell className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">{isEditing ? 'Edit Reminder' : 'Add New Reminder'}</h2>
                    <p className="text-orange-100 text-sm">Create a detailed reminder with all information</p>
                  </div>
                </div>
                <button
                  onClick={resetForm}
                  className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            {/* Form Content */}
            <div className="overflow-y-auto max-h-[calc(95vh-120px)]">
              <form onSubmit={handleSubmit} className="p-6 space-y-8">
                {/* Basic Information Section */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Bell className="h-5 w-5 text-orange-600 mr-2" />
                    Basic Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="Enter reminder title"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Transaction Type
                      </label>
                      <select
                        value={formData.transactionType}
                        onChange={(e) => setFormData({ ...formData, transactionType: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors"
                      >
                        {transactionTypeOptions.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description
                      </label>
                      <textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        rows="3"
                        placeholder="Enter detailed description"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* Customer Information Section */}
                <div className="bg-blue-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <User className="h-5 w-5 text-blue-600 mr-2" />
                    Customer Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Customer Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.customerName}
                        onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                        placeholder="Enter customer name"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.customerPhone}
                        onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                        placeholder="Enter phone number"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={formData.customerEmail}
                        onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                        placeholder="Enter email address"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* Date & Transaction Section */}
                <div className="bg-green-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Calendar className="h-5 w-5 text-green-600 mr-2" />
                    Date & Transaction Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Due Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={formData.dueDate}
                        onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Reminder Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={formData.reminderDate}
                        onChange={(e) => setFormData({ ...formData, reminderDate: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Reminder Time
                      </label>
                      <input
                        type="time"
                        value={formData.reminderTime}
                        onChange={(e) => setFormData({ ...formData, reminderTime: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Transaction ID *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.transactionId}
                        onChange={(e) => setFormData({ ...formData, transactionId: e.target.value })}
                        placeholder="e.g., TXN-001"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Amount (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={formData.amount}
                        onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                        placeholder="Enter amount"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Category
                      </label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                      >
                        {categoryOptions.map(category => (
                          <option key={category} value={category}>{category}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Status & Settings Section */}
                <div className="bg-purple-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <CheckCircle className="h-5 w-5 text-purple-600 mr-2" />
                    Status & Settings
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Status
                      </label>
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Reminded">Reminded</option>
                        <option value="Completed">Completed</option>
                        <option value="Overdue">Overdue</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Priority
                      </label>
                      <select
                        value={formData.priority}
                        onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Notes
                      </label>
                      <textarea
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        rows="3"
                        placeholder="Additional notes or instructions"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <div className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          checked={formData.autoReminder}
                          onChange={(e) => setFormData({ ...formData, autoReminder: e.target.checked })}
                          className="h-5 w-5 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                        />
                        <label className="text-sm font-medium text-gray-700">
                          Auto-send reminder 2 days before due date
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium shadow-sm"
                  >
                    {isEditing ? 'Update Reminder' : 'Create Reminder'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* View Reminder Modal */}
      {showViewModal && selectedReminder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => { setShowViewModal(false); setSelectedReminder(null); }}
            aria-hidden
          />

          <div className="relative bg-white rounded-2xl shadow-xl max-w-xl w-full overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h3 className="text-lg font-semibold text-gray-900">Reminder Details</h3>
              <button
                onClick={() => { setShowViewModal(false); setSelectedReminder(null); }}
                className="inline-flex items-center justify-center h-9 w-9 rounded-lg text-gray-500 hover:bg-gray-100"
                aria-label="Close details"
              >
                ×
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-gray-500">Title</div>
                  <div className="font-medium text-gray-900">{selectedReminder.title}</div>
                </div>
                <div>
                  <div className="text-gray-500">Transaction Type</div>
                  <div className="font-medium text-gray-900">{selectedReminder.transactionType}</div>
                </div>
                <div>
                  <div className="text-gray-500">Customer</div>
                  <div className="font-medium text-gray-900">{selectedReminder.customerName}</div>
                </div>
                <div>
                  <div className="text-gray-500">Phone</div>
                  <div className="font-medium text-gray-900">{selectedReminder.customerPhone}</div>
                </div>
                <div>
                  <div className="text-gray-500">Category</div>
                  <div className="font-medium text-gray-900">{selectedReminder.category}</div>
                </div>
                <div>
                  <div className="text-gray-500">Amount</div>
                  <div className="font-medium text-gray-900">₹{selectedReminder.amount || 0}</div>
                </div>
                <div>
                  <div className="text-gray-500">Due Date</div>
                  <div className="font-medium text-gray-900">{formatDate(selectedReminder.dueDate)}</div>
                </div>
                <div>
                  <div className="text-gray-500">Status</div>
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(selectedReminder.status)}`}>
                    {selectedReminder.status}
                  </span>
                </div>
              </div>
              
              {selectedReminder.description && (
                <div>
                  <div className="text-gray-500">Description</div>
                  <div className="font-medium text-gray-900">{selectedReminder.description}</div>
                </div>
              )}
              
              {selectedReminder.notes && (
                <div>
                  <div className="text-gray-500">Notes</div>
                  <div className="font-medium text-gray-900">{selectedReminder.notes}</div>
                </div>
              )}
              
              <div>
                <div className="text-gray-500">Verification Code</div>
                <div className="font-mono text-gray-900">{selectedReminder.digitalSignature?.verificationCode || 'N/A'}</div>
              </div>
              
              <div className="flex justify-end space-x-2 pt-4">
                <button
                  onClick={() => generatePDF(selectedReminder)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <Download className="h-4 w-4 inline mr-1" />
                  Download PDF
                </button>
                <button
                  onClick={() => shareWhatsApp(selectedReminder)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  <MessageCircle className="h-4 w-4 inline mr-1" />
                  WhatsApp
                </button>
                <button
                  onClick={() => { setShowViewModal(false); setSelectedReminder(null); }}
                  className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={cancelConfirm}
            aria-hidden
          />

          <div className="relative bg-white rounded-xl shadow-lg max-w-md w-full p-6">
            <div className="flex items-start space-x-3">
              <div className="bg-red-50 text-red-600 rounded-full p-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.72-1.36 3.485 0l5.516 9.818c.75 1.335-.213 2.983-1.742 2.983H4.483c-1.530-2.492-1.648-1.742-2.983L8.257 3.1zM11 13a1 1 0 10-2 0 1 1 0 002 0zm-1-8a1 1 0 00-.993.883L9 6v4a1 1 0 001.993.117L11 10V6a1 1 0 00-1-1z" clipRule="evenodd"/></svg>
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-semibold text-gray-900">Confirm Deletion</h4>
                <p className="mt-2 text-sm text-gray-600">{confirmMessage}</p>
                <div className="mt-4 flex justify-end space-x-2">
                  <button onClick={cancelConfirm} className="px-4 py-2 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50">Cancel</button>
                  <button onClick={performDeleteConfirm} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">Delete</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Reminders;