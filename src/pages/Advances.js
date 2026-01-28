import React, { useState, useEffect } from 'react';
import { FileText, Plus, Edit2, Trash2, Download, X } from 'lucide-react';

const Advances = () => {
  const [activeTab, setActiveTab] = useState('booking'); // 'booking' or 'agreement'
  const [bookingMemos, setBookingMemos] = useState([]);
  const [agreementMemos, setAgreementMemos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Booking Memo Form
  const [bookingForm, setBookingForm] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    plotNumber: '',
    village: '',
    area: '',
    location: '',
    totalAmount: '',
    advanceAmount: '',
    date: new Date().toISOString().split('T')[0]
  });

  // Agreement Memo Form
  const [agreementForm, setAgreementForm] = useState({
    developerName: '',
    developerPhone: '',
    developerEmail: '',
    developerCompany: 'SOMANING KOLI',
    developerGSTIN: '27DNJPK9124G1ZR',
    receiverName: '',
    receiverType: 'Land Owner',
    receiverPhone: '',
    receiverEmail: '',
    receiverAddress: '',
    village: '',
    surveyNo: '',
    area: '',
    location: '',
    description: '',
    finalDecidedAmount: '',
    advanceGivenAmount: '',
    paymentMode: 'Cash',
    chequeNo: '',
    advanceType: 'Adjustable',
    advanceCondition: 'The advance amount is adjustable against the final sale price. In case of deal failure, advance will be refunded as per terms and conditions.',
    validityPeriod: 30,
    propertyInspectionRights: true,
    documentVerificationRights: true,
    negotiationAllowed: false,
    additionalTerms: '',
    date: new Date().toISOString().split('T')[0]
  });

  // Handle Booking Form Change
  const handleBookingChange = (e) => {
    const { name, value } = e.target;
    setBookingForm(f => ({ ...f, [name]: value }));
  };

  // Handle Agreement Form Change
  const handleAgreementChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      setAgreementForm(f => ({ ...f, [name]: checked }));
    } else {
      setAgreementForm(f => ({ ...f, [name]: value }));
    }
  };

  // Submit Booking Memo
  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    try {
      // In real app, this would save to backend and generate PDF
      console.log('Booking Memo:', bookingForm);
      alert('✅ Advance Booking Memo saved successfully!');
      setShowModal(false);
      setBookingForm({
        customerName: '',
        customerPhone: '',
        customerEmail: '',
        plotNumber: '',
        village: '',
        area: '',
        location: '',
        totalAmount: '',
        advanceAmount: '',
        date: new Date().toISOString().split('T')[0]
      });
    } catch (err) {
      console.error('Error:', err);
    }
  };

  // Submit Agreement Memo
  const handleAgreementSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('https://property-backend-new.onrender.com/api/advances', {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(agreementForm)
      });

      const data = await res.json();
      if (data.success) {
        alert('✅ Advance Agreement Memo saved successfully!');
        setShowModal(false);
        setEditingId(null);
        setAgreementForm({
          developerName: '',
          developerPhone: '',
          developerEmail: '',
          developerCompany: 'SOMANING KOLI',
          developerGSTIN: '27DNJPK9124G1ZR',
          receiverName: '',
          receiverType: 'Land Owner',
          receiverPhone: '',
          receiverEmail: '',
          receiverAddress: '',
          village: '',
          surveyNo: '',
          area: '',
          location: '',
          description: '',
          finalDecidedAmount: '',
          advanceGivenAmount: '',
          paymentMode: 'Cash',
          chequeNo: '',
          advanceType: 'Adjustable',
          validityPeriod: 30,
          propertyInspectionRights: true,
          documentVerificationRights: true,
          negotiationAllowed: false,
          additionalTerms: '',
          date: new Date().toISOString().split('T')[0]
        });
        // Refresh list
        fetchAgreements();
      }
    } catch (err) {
      console.error('Error:', err);
      alert('❌ Error saving agreement');
    }
  };

  const fetchAgreements = async () => {
    setLoading(true);
    try {
      const res = await fetch('https://property-backend-new.onrender.com/api/advances', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await res.json();
      if (data.success) {
        setAgreementMemos(data.agreements);
      }
    } catch (err) {
      console.error('Error fetching agreements:', err);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (activeTab === 'agreement') {
      fetchAgreements();
    }
  }, [activeTab]);

  const handleDownloadPDF = async (id) => {
    try {
      const res = await fetch(`https://property-backend-new.onrender.com/api/advances/${id}/generate-pdf`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await res.json();
      if (data.success) {
        // In real app, this would download the PDF
        alert('✅ PDF generated successfully!');
      }
    } catch (err) {
      console.error('Error generating PDF:', err);
      alert('❌ Error generating PDF');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    
    try {
      const res = await fetch(`https://property-backend-new.onrender.com/api/advances/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await res.json();
      if (data.success) {
        fetchAgreements();
      }
    } catch (err) {
      console.error('Error:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <FileText className="h-8 w-8 text-blue-600" />
            Advance Management
          </h1>
          <p className="text-gray-600">Manage Booking & Agreement Memos</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow">
        <div className="flex border-b">
          <button
            onClick={() => setActiveTab('booking')}
            className={`flex-1 py-4 font-semibold text-center ${activeTab === 'booking' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-600'}`}
          >
            📋 Advance Booking Memo
          </button>
          <button
            onClick={() => setActiveTab('agreement')}
            className={`flex-1 py-4 font-semibold text-center ${activeTab === 'agreement' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-600'}`}
          >
            🤝 Advance Agreement Memo
          </button>
        </div>

        {/* Booking Memo Tab */}
        {activeTab === 'booking' && (
          <div className="p-6">
            <div className="max-w-4xl">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Advance Booking Confirmation (Customer Side)</h2>
              <p className="text-gray-600 mb-6">Generate booking memo when customer pays advance for a property.</p>

              <button
                onClick={() => setShowModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 flex items-center gap-2 mb-6"
              >
                <Plus className="h-5 w-5" />
                Create Booking Memo
              </button>

              <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6">
                <h3 className="font-semibold text-blue-900 mb-3">📄 Booking Memo includes:</h3>
                <ul className="space-y-2 text-blue-800">
                  <li>✓ Customer & Plot Details</li>
                  <li>✓ Payment Amount & Date</li>
                  <li>✓ Balance Due Amount</li>
                  <li>✓ Company Branding (Logo, GSTIN)</li>
                  <li>✓ Automatic PDF generation</li>
                  <li>✓ Auto WhatsApp/Email delivery</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Agreement Memo Tab */}
        {activeTab === 'agreement' && (
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Advance Agreement Memo (Developer Side)</h2>
                <p className="text-gray-600">Create agreement when developer gives advance to land owner/broker.</p>
              </div>
              <button
                onClick={() => {
                  setEditingId(null);
                  setShowModal(true);
                }}
                className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 flex items-center gap-2"
              >
                <Plus className="h-5 w-5" />
                New Agreement
              </button>
            </div>

            {/* Agreements List */}
            {loading ? (
              <div className="text-center py-8 text-gray-500">Loading...</div>
            ) : agreementMemos.length === 0 ? (
              <div className="text-center py-8 text-gray-400">No agreements yet. Create one to get started.</div>
            ) : (
              <div className="space-y-4">
                {agreementMemos.map((agreement) => (
                  <div key={agreement._id} className="bg-white border rounded-lg p-4 hover:shadow-md transition">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-gray-900">{agreement.receiverName}</h3>
                          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                            {agreement.receiverType}
                          </span>
                          <span className={`text-xs px-2 py-1 rounded font-semibold ${agreement.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                            {agreement.status}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">📍 {agreement.village} - {agreement.area} sq.ft.</p>
                        <div className="flex gap-4 mt-2 text-sm">
                          <span>💰 Advance: ₹{agreement.advanceGivenAmount.toLocaleString('en-IN')}</span>
                          <span>📅 Valid till: {new Date(agreement.validityEndDate).toLocaleDateString()}</span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleDownloadPDF(agreement._id)}
                          className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200"
                          title="Download PDF"
                        >
                          <Download className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => {
                            setEditingId(agreement._id);
                            setAgreementForm(agreement);
                            setShowModal(true);
                          }}
                          className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200"
                          title="Edit"
                        >
                          <Edit2 className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(agreement._id)}
                          className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"
                          title="Delete"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-0 relative max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 flex items-center justify-between px-6 py-4 border-b bg-gradient-to-r from-blue-600 to-blue-700">
              <h2 className="text-xl font-bold text-white">
                {activeTab === 'booking' ? 'Advance Booking Memo' : 'Advance Agreement Memo'}
              </h2>
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditingId(null);
                }}
                className="text-white text-2xl hover:bg-white/20 rounded-lg px-2 py-1"
              >
                ×
              </button>
            </div>

            {activeTab === 'booking' && (
              <form onSubmit={handleBookingSubmit} className="space-y-4 p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Customer Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="customerName"
                    placeholder="Customer Name"
                    value={bookingForm.customerName}
                    onChange={handleBookingChange}
                    required
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  />
                  <input
                    type="tel"
                    name="customerPhone"
                    placeholder="Phone"
                    value={bookingForm.customerPhone}
                    onChange={handleBookingChange}
                    required
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  />
                  <input
                    type="email"
                    name="customerEmail"
                    placeholder="Email"
                    value={bookingForm.customerEmail}
                    onChange={handleBookingChange}
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  />
                </div>

                <h3 className="font-semibold text-gray-900 mb-4 mt-6">Property Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="plotNumber"
                    placeholder="Plot Number"
                    value={bookingForm.plotNumber}
                    onChange={handleBookingChange}
                    required
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  />
                  <input
                    type="text"
                    name="village"
                    placeholder="Village"
                    value={bookingForm.village}
                    onChange={handleBookingChange}
                    required
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  />
                  <input
                    type="text"
                    name="area"
                    placeholder="Area (sq.ft.)"
                    value={bookingForm.area}
                    onChange={handleBookingChange}
                    required
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  />
                  <input
                    type="text"
                    name="location"
                    placeholder="Location"
                    value={bookingForm.location}
                    onChange={handleBookingChange}
                    required
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  />
                </div>

                <h3 className="font-semibold text-gray-900 mb-4 mt-6">Payment Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="number"
                    name="totalAmount"
                    placeholder="Total Amount (₹)"
                    value={bookingForm.totalAmount}
                    onChange={handleBookingChange}
                    required
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  />
                  <input
                    type="number"
                    name="advanceAmount"
                    placeholder="Advance Amount (₹)"
                    value={bookingForm.advanceAmount}
                    onChange={handleBookingChange}
                    required
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  />
                  <input
                    type="date"
                    name="date"
                    value={bookingForm.date}
                    onChange={handleBookingChange}
                    required
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full mt-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
                >
                  Generate Booking Memo
                </button>
              </form>
            )}

            {activeTab === 'agreement' && (
              <form onSubmit={handleAgreementSubmit} className="space-y-4 p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Developer Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="developerName"
                    placeholder="Developer Name"
                    value={agreementForm.developerName}
                    onChange={handleAgreementChange}
                    required
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  />
                  <input
                    type="tel"
                    name="developerPhone"
                    placeholder="Phone"
                    value={agreementForm.developerPhone}
                    onChange={handleAgreementChange}
                    required
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  />
                </div>

                <h3 className="font-semibold text-gray-900 mb-4 mt-6">Property Owner / Broker Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="receiverName"
                    placeholder="Name"
                    value={agreementForm.receiverName}
                    onChange={handleAgreementChange}
                    required
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  />
                  <select
                    name="receiverType"
                    value={agreementForm.receiverType}
                    onChange={handleAgreementChange}
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  >
                    <option value="Land Owner">Land Owner</option>
                    <option value="Broker">Broker</option>
                    <option value="Property Owner">Property Owner</option>
                  </select>
                  <input
                    type="tel"
                    name="receiverPhone"
                    placeholder="Phone"
                    value={agreementForm.receiverPhone}
                    onChange={handleAgreementChange}
                    required
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  />
                  <input
                    type="email"
                    name="receiverEmail"
                    placeholder="Email"
                    value={agreementForm.receiverEmail}
                    onChange={handleAgreementChange}
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  />
                </div>

                <h3 className="font-semibold text-gray-900 mb-4 mt-6">Property Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="village"
                    placeholder="Village"
                    value={agreementForm.village}
                    onChange={handleAgreementChange}
                    required
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  />
                  <input
                    type="text"
                    name="surveyNo"
                    placeholder="Survey No"
                    value={agreementForm.surveyNo}
                    onChange={handleAgreementChange}
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  />
                  <input
                    type="text"
                    name="area"
                    placeholder="Area (sq.ft.)"
                    value={agreementForm.area}
                    onChange={handleAgreementChange}
                    required
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  />
                  <input
                    type="text"
                    name="location"
                    placeholder="Location"
                    value={agreementForm.location}
                    onChange={handleAgreementChange}
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  />
                </div>

                <h3 className="font-semibold text-gray-900 mb-4 mt-6">Financial Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="number"
                    name="finalDecidedAmount"
                    placeholder="Final Amount (₹)"
                    value={agreementForm.finalDecidedAmount}
                    onChange={handleAgreementChange}
                    required
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  />
                  <input
                    type="number"
                    name="advanceGivenAmount"
                    placeholder="Advance Given (₹)"
                    value={agreementForm.advanceGivenAmount}
                    onChange={handleAgreementChange}
                    required
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  />
                  <select
                    name="paymentMode"
                    value={agreementForm.paymentMode}
                    onChange={handleAgreementChange}
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  >
                    <option value="Cash">Cash</option>
                    <option value="Cheque">Cheque</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="NEFT">NEFT</option>
                    <option value="RTGS">RTGS</option>
                  </select>
                  <select
                    name="advanceType"
                    value={agreementForm.advanceType}
                    onChange={handleAgreementChange}
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  >
                    <option value="Refundable">Refundable</option>
                    <option value="Non-Refundable">Non-Refundable</option>
                    <option value="Adjustable">Adjustable</option>
                  </select>
                </div>

                <h3 className="font-semibold text-gray-900 mb-4 mt-6">Agreement Terms</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="number"
                    name="validityPeriod"
                    placeholder="Validity Period (days)"
                    value={agreementForm.validityPeriod}
                    onChange={handleAgreementChange}
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  />
                  <input
                    type="date"
                    name="date"
                    value={agreementForm.date}
                    onChange={handleAgreementChange}
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  />
                </div>

                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="propertyInspectionRights"
                      checked={agreementForm.propertyInspectionRights}
                      onChange={handleAgreementChange}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="ml-2 text-sm text-gray-700">Property Inspection Rights</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="documentVerificationRights"
                      checked={agreementForm.documentVerificationRights}
                      onChange={handleAgreementChange}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="ml-2 text-sm text-gray-700">Document Verification Rights</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="negotiationAllowed"
                      checked={agreementForm.negotiationAllowed}
                      onChange={handleAgreementChange}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="ml-2 text-sm text-gray-700">Negotiation Allowed</span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full mt-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700"
                >
                  {editingId ? 'Update Agreement' : 'Create Agreement'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Advances;
