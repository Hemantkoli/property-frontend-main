import React, { useState, useEffect } from 'react';
import { TrendingUp, DollarSign, MapPin, Plus, Eye, Phone, FileText, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AgentDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [sales, setSales] = useState([]);
  const [commissionData, setCommissionData] = useState(null);
  const [followUps, setFollowUps] = useState([]);
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [showAddBooking, setShowAddBooking] = useState(false);
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [customerForm, setCustomerForm] = useState({
    name: '',
    phone: '',
    email: '',
    location: '',
    plotInterested: '',
    notes: ''
  });
  const [bookingForm, setBookingForm] = useState({
    customerName: '',
    plotNumber: '',
    amount: '',
    paymentMode: 'cash',
    date: new Date().toISOString().split('T')[0]
  });
  const [paymentForm, setPaymentForm] = useState({
    customerName: '',
    plotNumber: '',
    amount: '',
    paymentMode: 'cash',
    date: new Date().toISOString().split('T')[0],
    reference: ''
  });

  // Mock data for agent
  const mockSales = [
    { id: 1, plotNumber: 'A-101', customerName: 'Rajesh Sharma', amount: 500000, date: '2025-12-10', status: 'completed' },
    { id: 2, plotNumber: 'B-205', customerName: 'Priya Patel', amount: 750000, date: '2025-12-09', status: 'completed' },
    { id: 3, plotNumber: 'C-312', customerName: 'Amit Singh', amount: 600000, date: '2025-12-08', status: 'pending' }
  ];

  const mockCommission = {
    monthlyTarget: 1500000,
    achieved: 1850000,
    percentage: 123,
    totalCommission: 46250,
    earned: 46250,
    pending: 0,
    rate: 2.5
  };

  const mockTopLocations = [
    { location: 'Downtown Plaza', inquiries: 15, sales: 3 },
    { location: 'Green Valley', inquiries: 12, sales: 2 },
    { location: 'Riverside Garden', inquiries: 10, sales: 2 },
    { location: 'Tech Park', inquiries: 8, sales: 1 }
  ];

  const mockFollowUps = [
    { id: 1, customerName: 'Vikram Gupta', phone: '9876543210', lastContact: '2025-12-11', nextFollowUp: '2025-12-13', status: 'pending' },
    { id: 2, customerName: 'Neha Sharma', phone: '9765432109', lastContact: '2025-12-10', nextFollowUp: '2025-12-12', status: 'interested' },
    { id: 3, customerName: 'Sanjay Patel', phone: '9654321098', lastContact: '2025-12-09', nextFollowUp: '2025-12-14', status: 'pending' }
  ];

  const mockLeads = [
    { id: 1, name: 'Deepak Verma', phone: '9876123456', source: 'Phone Call', plotInterest: 'A-102', status: 'hot' },
    { id: 2, name: 'Sunita Desai', phone: '9765123456', source: 'Walk-in', plotInterest: 'B-201', status: 'warm' },
    { id: 3, name: 'Rahul Joshi', phone: '9654123456', source: 'Referral', plotInterest: 'C-310', status: 'cold' }
  ];

  useEffect(() => {
    setSales(mockSales);
    setCommissionData(mockCommission);
    setFollowUps(mockFollowUps);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddCustomer = () => {
    if (customerForm.name && customerForm.phone) {
      console.log('Adding customer:', customerForm);
      setCustomerForm({ name: '', phone: '', email: '', location: '', plotInterested: '', notes: '' });
      setShowAddCustomer(false);
      alert('Customer inquiry added successfully!');
    }
  };

  const handleAddBooking = () => {
    if (bookingForm.customerName && bookingForm.plotNumber && bookingForm.amount) {
      console.log('Adding booking:', bookingForm);
      setBookingForm({ customerName: '', plotNumber: '', amount: '', paymentMode: 'cash', date: new Date().toISOString().split('T')[0] });
      setShowAddBooking(false);
      alert('Advance booking memo created!');
    }
  };

  const handleAddPayment = () => {
    if (paymentForm.customerName && paymentForm.plotNumber && paymentForm.amount) {
      console.log('Adding payment:', paymentForm);
      setPaymentForm({ customerName: '', plotNumber: '', amount: '', paymentMode: 'cash', date: new Date().toISOString().split('T')[0], reference: '' });
      setShowAddPayment(false);
      alert('Payment recorded successfully!');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg p-6">
        <h1 className="text-3xl font-bold">Welcome, {user?.name}! 👋</h1>
        <p className="text-blue-100 mt-2">Agent Dashboard - Track Your Sales & Commission</p>
      </div>

      {/* Quick Stats */}
      {commissionData && (
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Monthly Sales</p>
                <p className="text-2xl font-bold text-gray-900">₹{mockSales.length}</p>
              </div>
              <TrendingUp className="h-10 w-10 text-green-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Target Achievement</p>
                <p className="text-2xl font-bold text-gray-900">{commissionData.percentage}%</p>
              </div>
              <TrendingUp className="h-10 w-10 text-blue-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Commission Earned</p>
                <p className="text-2xl font-bold text-gray-900">₹{(commissionData.earned / 1000).toFixed(1)}K</p>
              </div>
              <DollarSign className="h-10 w-10 text-yellow-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Pending Follow-ups</p>
                <p className="text-2xl font-bold text-gray-900">{followUps.filter(f => f.status === 'pending').length}</p>
              </div>
              <Phone className="h-10 w-10 text-orange-500" />
            </div>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="bg-white rounded-lg shadow border-b border-gray-200">
        <nav className="flex flex-wrap">
          {[
            { id: 'overview', label: 'Dashboard', icon: '📊' },
            { id: 'sales', label: 'My Sales', icon: '💼' },
            { id: 'plots', label: 'Plot List', icon: '📍' },
            { id: 'leads', label: 'Leads', icon: '👤' },
            { id: 'followups', label: 'Follow-ups', icon: '📞' },
            { id: 'payments', label: 'Payments', icon: '💳' },
            { id: 'commission', label: 'Commission', icon: '💰' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-700 hover:text-gray-900'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Dashboard Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Top Locations */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-blue-600" />
              Top Locations - Daily Enquiries
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {mockTopLocations.map((loc, idx) => (
                <div key={idx} className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-200">
                  <h3 className="font-semibold text-gray-900">{loc.location}</h3>
                  <div className="grid grid-cols-2 gap-4 mt-3">
                    <div className="bg-white rounded p-2">
                      <p className="text-xs text-gray-600">Total Enquiries</p>
                      <p className="text-lg font-bold text-blue-600">{loc.inquiries}</p>
                    </div>
                    <div className="bg-white rounded p-2">
                      <p className="text-xs text-gray-600">Sales Made</p>
                      <p className="text-lg font-bold text-green-600">{loc.sales}</p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Conversion: {((loc.sales / loc.inquiries) * 100).toFixed(1)}%</p>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-4 gap-4">
              <button
                onClick={() => setShowAddCustomer(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-3 font-medium flex items-center justify-center gap-2 transition"
              >
                <Plus className="h-5 w-5" />
                Add Enquiry
              </button>
              <button
                onClick={() => setShowAddBooking(true)}
                className="bg-green-600 hover:bg-green-700 text-white rounded-lg py-3 font-medium flex items-center justify-center gap-2 transition"
              >
                <FileText className="h-5 w-5" />
                Booking Memo
              </button>
              <button
                onClick={() => setShowAddPayment(true)}
                className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg py-3 font-medium flex items-center justify-center gap-2 transition"
              >
                <DollarSign className="h-5 w-5" />
                Add Payment
              </button>
              <button
                onClick={() => setActiveTab('commission')}
                className="bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg py-3 font-medium flex items-center justify-center gap-2 transition"
              >
                <TrendingUp className="h-5 w-5" />
                Commission
              </button>
            </div>
          </div>
        </div>
      )}

      {/* My Sales */}
      {activeTab === 'sales' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">My Sales This Month</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b">
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Plot</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Customer</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Amount</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Date</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((sale) => (
                  <tr key={sale.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 font-semibold text-gray-900">{sale.plotNumber}</td>
                    <td className="px-4 py-3 text-gray-700">{sale.customerName}</td>
                    <td className="px-4 py-3 font-semibold text-green-600">₹{(sale.amount / 100000).toFixed(1)}L</td>
                    <td className="px-4 py-3 text-gray-600">{sale.date}</td>
                    <td className="px-4 py-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        sale.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {sale.status === 'completed' ? '✓ Completed' : '⏳ Pending'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-gray-700">
              <strong>Total Sales Value:</strong> ₹{(sales.reduce((a, s) => a + s.amount, 0) / 100000).toFixed(1)}L
            </p>
          </div>
        </div>
      )}

      {/* Plot List (View Only) */}
      {activeTab === 'plots' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Available Plots</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b">
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Plot No.</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Location</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Area (Sq.Ft)</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Price</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Action</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { no: 'A-101', location: 'Downtown Plaza', area: 1200, price: 5000000, status: 'Available' },
                  { no: 'A-102', location: 'Downtown Plaza', area: 1500, price: 6000000, status: 'Available' },
                  { no: 'B-201', location: 'Green Valley', area: 2000, price: 8000000, status: 'Available' },
                  { no: 'B-202', location: 'Green Valley', area: 1800, price: 7500000, status: 'Booked' }
                ].map((plot, idx) => (
                  <tr key={idx} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 font-semibold text-gray-900">{plot.no}</td>
                    <td className="px-4 py-3 text-gray-700">{plot.location}</td>
                    <td className="px-4 py-3 text-gray-700">{plot.area.toLocaleString()}</td>
                    <td className="px-4 py-3 font-semibold text-gray-900">₹{(plot.price / 100000).toFixed(1)}L</td>
                    <td className="px-4 py-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        plot.status === 'Available'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {plot.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1">
                        <Eye className="h-4 w-4" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Leads */}
      {activeTab === 'leads' && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Lead Details</h2>
            <button
              onClick={() => setShowAddCustomer(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition"
            >
              <Plus className="h-4 w-4" />
              Add New Lead
            </button>
          </div>
          <div className="space-y-3">
            {mockLeads.map((lead) => (
              <div key={lead.id} className={`p-4 rounded-lg border-2 ${
                lead.status === 'hot'
                  ? 'border-red-300 bg-red-50'
                  : lead.status === 'warm'
                  ? 'border-yellow-300 bg-yellow-50'
                  : 'border-blue-300 bg-blue-50'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{lead.name}</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      📞 {lead.phone} | 📍 {lead.plotInterest} | Source: {lead.source}
                    </p>
                  </div>
                  <div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                      lead.status === 'hot'
                        ? 'bg-red-200 text-red-800'
                        : lead.status === 'warm'
                        ? 'bg-yellow-200 text-yellow-800'
                        : 'bg-blue-200 text-blue-800'
                    }`}>
                      {lead.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Follow-ups */}
      {activeTab === 'followups' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Customer Follow-up List</h2>
          <div className="space-y-3">
            {followUps.map((followUp) => (
              <div key={followUp.id} className="p-4 rounded-lg border border-gray-200 hover:shadow-md transition">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{followUp.customerName}</h3>
                    <div className="grid grid-cols-3 gap-4 mt-2 text-sm text-gray-600">
                      <div>📞 {followUp.phone}</div>
                      <div>📅 Last: {followUp.lastContact}</div>
                      <div>⏰ Next: {followUp.nextFollowUp}</div>
                    </div>
                  </div>
                  <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
                    Call Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Payments */}
      {activeTab === 'payments' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Customer Payments</h2>
              <button
                onClick={() => setShowAddPayment(true)}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition"
              >
                <Plus className="h-4 w-4" />
                Add Payment
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b">
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Customer</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Plot</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Amount</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Mode</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { customer: 'Rajesh Sharma', plot: 'A-101', amount: 500000, mode: 'Bank', date: '2025-12-10' },
                    { customer: 'Priya Patel', plot: 'B-205', amount: 250000, mode: 'Cash', date: '2025-12-09' },
                    { customer: 'Amit Singh', plot: 'C-312', amount: 300000, mode: 'Cheque', date: '2025-12-08' }
                  ].map((payment, idx) => (
                    <tr key={idx} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-900">{payment.customer}</td>
                      <td className="px-4 py-3 font-semibold text-gray-900">{payment.plot}</td>
                      <td className="px-4 py-3 font-semibold text-green-600">₹{(payment.amount / 100000).toFixed(1)}L</td>
                      <td className="px-4 py-3 text-gray-600">{payment.mode}</td>
                      <td className="px-4 py-3 text-gray-600">{payment.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Commission Report */}
      {activeTab === 'commission' && commissionData && (
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg shadow p-6 border border-yellow-200">
              <p className="text-sm text-gray-700 mb-2">Monthly Target</p>
              <p className="text-3xl font-bold text-yellow-700">₹{(commissionData.monthlyTarget / 100000).toFixed(1)}L</p>
              <p className="text-xs text-gray-600 mt-2">Your sales goal</p>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg shadow p-6 border border-blue-200">
              <p className="text-sm text-gray-700 mb-2">Amount Achieved</p>
              <p className="text-3xl font-bold text-blue-700">₹{(commissionData.achieved / 100000).toFixed(1)}L</p>
              <p className="text-xs text-gray-600 mt-2">{commissionData.percentage}% of target</p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg shadow p-6 border border-green-200">
              <p className="text-sm text-gray-700 mb-2">Commission Earned</p>
              <p className="text-3xl font-bold text-green-700">₹{(commissionData.earned / 1000).toFixed(0)}K</p>
              <p className="text-xs text-gray-600 mt-2">@ {commissionData.rate}% rate</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Commission Breakdown</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-700">Total Commission Eligible</span>
                <span className="font-bold text-gray-900">₹{(commissionData.totalCommission / 1000).toFixed(0)}K</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                <span className="text-green-700 font-semibold">Commission Earned</span>
                <span className="font-bold text-green-700">₹{(commissionData.earned / 1000).toFixed(0)}K</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <span className="text-yellow-700 font-semibold">Pending Payments</span>
                <span className="font-bold text-yellow-700">₹{(commissionData.pending / 1000).toFixed(0)}K</span>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg shadow p-6 border border-blue-200">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-blue-900 mb-1">Commission Details</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>✓ Commission Rate: {commissionData.rate}%</li>
                  <li>✓ Calculated on: Completed Sales</li>
                  <li>✓ Payment Schedule: Monthly</li>
                  <li>✓ Next Payout: End of Month</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {/* Add Customer Inquiry Modal */}
      {showAddCustomer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4 max-h-96 overflow-y-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Add Customer Inquiry</h2>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Customer Name"
                value={customerForm.name}
                onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={customerForm.phone}
                onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
              <input
                type="email"
                placeholder="Email (Optional)"
                value={customerForm.email}
                onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
              <input
                type="text"
                placeholder="Interested Location"
                value={customerForm.location}
                onChange={(e) => setCustomerForm({ ...customerForm, location: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
              <input
                type="text"
                placeholder="Plot Number (Optional)"
                value={customerForm.plotInterested}
                onChange={(e) => setCustomerForm({ ...customerForm, plotInterested: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
              <textarea
                placeholder="Notes"
                value={customerForm.notes}
                onChange={(e) => setCustomerForm({ ...customerForm, notes: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm h-20"
              />
            </div>
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => setShowAddCustomer(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleAddCustomer}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Booking Memo Modal */}
      {showAddBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4 max-h-96 overflow-y-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Add Advance Booking Memo (Isarat Receipt)</h2>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Customer Name"
                value={bookingForm.customerName}
                onChange={(e) => setBookingForm({ ...bookingForm, customerName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
              <input
                type="text"
                placeholder="Plot Number"
                value={bookingForm.plotNumber}
                onChange={(e) => setBookingForm({ ...bookingForm, plotNumber: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
              <input
                type="number"
                placeholder="Booking Amount"
                value={bookingForm.amount}
                onChange={(e) => setBookingForm({ ...bookingForm, amount: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
              <select
                value={bookingForm.paymentMode}
                onChange={(e) => setBookingForm({ ...bookingForm, paymentMode: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              >
                <option value="cash">Cash</option>
                <option value="cheque">Cheque</option>
                <option value="bank">Bank Transfer</option>
              </select>
              <input
                type="date"
                value={bookingForm.date}
                onChange={(e) => setBookingForm({ ...bookingForm, date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
            </div>
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => setShowAddBooking(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleAddBooking}
                className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium"
              >
                Create Memo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Payment Modal */}
      {showAddPayment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4 max-h-96 overflow-y-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Add Customer Payment</h2>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Customer Name"
                value={paymentForm.customerName}
                onChange={(e) => setPaymentForm({ ...paymentForm, customerName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
              <input
                type="text"
                placeholder="Plot Number"
                value={paymentForm.plotNumber}
                onChange={(e) => setPaymentForm({ ...paymentForm, plotNumber: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
              <input
                type="number"
                placeholder="Payment Amount"
                value={paymentForm.amount}
                onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
              <select
                value={paymentForm.paymentMode}
                onChange={(e) => setPaymentForm({ ...paymentForm, paymentMode: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              >
                <option value="cash">Cash</option>
                <option value="cheque">Cheque</option>
                <option value="bank">Bank Transfer</option>
              </select>
              <input
                type="date"
                value={paymentForm.date}
                onChange={(e) => setPaymentForm({ ...paymentForm, date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
              <input
                type="text"
                placeholder="Reference (Cheque/Transaction No.)"
                value={paymentForm.reference}
                onChange={(e) => setPaymentForm({ ...paymentForm, reference: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
            </div>
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => setShowAddPayment(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleAddPayment}
                className="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium"
              >
                Record Payment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentDashboard;
