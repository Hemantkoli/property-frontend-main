import React, { useState, useEffect } from 'react';
import { Plus, Download, Edit2, Trash2 } from 'lucide-react';
import { generateAgreementPDF } from '../services/agreementPdfGenerator';

const defaultAgreement = {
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
};

const AdvanceAgreementMemo = () => {
  const [agreements, setAgreements] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [agreementForm, setAgreementForm] = useState(defaultAgreement);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAgreements();
  }, []);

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
        setAgreements(data.agreements || []);
      }
    } catch (err) {
      console.error('Error fetching agreements:', err);
    }
    setLoading(false);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      setAgreementForm(f => ({ ...f, [name]: checked }));
    } else {
      setAgreementForm(f => ({ ...f, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const method = editingId ? 'PUT' : 'POST';
      const url = editingId 
        ? `https://property-backend-new.onrender.com/api/advances/${editingId}`
        : 'https://property-backend-new.onrender.com/api/advances';

      // Calculate validity end date
      const submissionData = { ...agreementForm };
      if (!submissionData.validityEndDate || submissionData.validityEndDate === '') {
        const endDate = new Date(agreementForm.date);
        endDate.setDate(endDate.getDate() + parseInt(agreementForm.validityPeriod || 30));
        submissionData.validityEndDate = endDate.toISOString();
      }

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(submissionData)
      });

      const data = await res.json();
      if (data.success) {
        alert('✅ Advance Agreement Memo saved successfully!');
        setShowModal(false);
        setEditingId(null);
        setAgreementForm(defaultAgreement);
        fetchAgreements();
      } else {
        alert('❌ Error: ' + data.error);
      }
    } catch (err) {
      console.error('Error:', err);
      alert('❌ Error saving agreement');
    }
  };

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
      if (data.success && data.pdfPath) {
        // Download the PDF
        const link = document.createElement('a');
        link.href = `https://property-backend-new.onrender.com/${data.pdfPath}`;
        link.download = data.fileName || 'Advance-Agreement.pdf';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        alert('✅ PDF downloaded successfully!');
      } else {
        alert('✅ PDF generated! Please check your downloads folder.');
      }
    } catch (err) {
      console.error('Error:', err);
      alert('❌ Error generating PDF');
    }
  };

  const handleEdit = (agreement) => {
    setAgreementForm(agreement);
    setEditingId(agreement._id);
    setShowModal(true);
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
      alert('❌ Error deleting agreement');
    }
  };

  const handleGenerateAgreementPDF = async () => {
    try {
      const result = await generateAgreementPDF(agreementForm);
      if (result.success) {
        alert('✅ Agreement PDF generated and downloaded!');
      } else {
        alert('❌ Error generating PDF: ' + result.error);
      }
    } catch (err) {
      console.error('Error:', err);
      alert('❌ Error generating PDF');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">🤝 Advance Agreement Memo</h1>
          <p className="text-gray-600">Create agreement when developer gives advance to land owner/broker</p>
        </div>
        <button
          onClick={() => {
            setEditingId(null);
            setAgreementForm(defaultAgreement);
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
      ) : agreements.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-500 text-lg">No agreements yet. Create one to get started!</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="bg-gradient-to-r from-green-600 to-green-700 px-6 py-4">
            <h2 className="text-white font-bold text-lg">📋 Saved Advance Agreements ({agreements.length})</h2>
            <p className="text-green-50 text-sm">All recorded developer advance agreements and details</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Receiver Name</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Village</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Area</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Final Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Advance Given</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Valid Till</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Status</th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {agreements.map((agreement) => (
                  <tr key={agreement._id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{agreement.receiverName}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        {agreement.receiverType}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{agreement.village}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{agreement.area}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">₹{agreement.finalDecidedAmount?.toLocaleString('en-IN')}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-green-700">₹{agreement.advanceGivenAmount?.toLocaleString('en-IN')}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{new Date(agreement.validityEndDate).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`text-xs px-2 py-1 rounded font-semibold ${agreement.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                        {agreement.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleDownloadPDF(agreement._id)}
                          className="p-1.5 bg-blue-50 text-blue-600 rounded hover:bg-blue-100"
                          title="Download PDF"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(agreement)}
                          className="p-1.5 bg-green-50 text-green-600 rounded hover:bg-green-100"
                          title="Edit"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(agreement._id)}
                          className="p-1.5 bg-red-50 text-red-600 rounded hover:bg-red-100"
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
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-0 relative max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 flex items-center justify-between px-6 py-4 border-b bg-gradient-to-r from-green-600 to-green-700">
              <h2 className="text-xl font-bold text-white">
                {editingId ? 'Edit' : 'Create'} Agreement Memo
              </h2>
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditingId(null);
                  setAgreementForm(defaultAgreement);
                }}
                className="text-white text-2xl hover:bg-white/20 rounded px-2 py-1"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Developer Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  name="developerName"
                  placeholder="Developer Name"
                  value={agreementForm.developerName}
                  onChange={handleChange}
                  required
                  className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300"
                />
                <input
                  type="tel"
                  name="developerPhone"
                  placeholder="Phone"
                  value={agreementForm.developerPhone}
                  onChange={handleChange}
                  required
                  className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300"
                />
              </div>

              <h3 className="font-semibold text-gray-900 mb-4 mt-6">Property Owner / Broker Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  name="receiverName"
                  placeholder="Name"
                  value={agreementForm.receiverName}
                  onChange={handleChange}
                  required
                  className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300"
                />
                <select
                  name="receiverType"
                  value={agreementForm.receiverType}
                  onChange={handleChange}
                  className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300"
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
                  onChange={handleChange}
                  required
                  className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300"
                />
                <input
                  type="email"
                  name="receiverEmail"
                  placeholder="Email"
                  value={agreementForm.receiverEmail}
                  onChange={handleChange}
                  className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300"
                />
              </div>

              <h3 className="font-semibold text-gray-900 mb-4 mt-6">Property Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  name="village"
                  placeholder="Village"
                  value={agreementForm.village}
                  onChange={handleChange}
                  required
                  className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300"
                />
                <input
                  type="text"
                  name="surveyNo"
                  placeholder="Survey No"
                  value={agreementForm.surveyNo}
                  onChange={handleChange}
                  className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300"
                />
                <input
                  type="text"
                  name="area"
                  placeholder="Area (sq.ft.)"
                  value={agreementForm.area}
                  onChange={handleChange}
                  required
                  className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300"
                />
                <input
                  type="text"
                  name="location"
                  placeholder="Location"
                  value={agreementForm.location}
                  onChange={handleChange}
                  className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300"
                />
              </div>

              <h3 className="font-semibold text-gray-900 mb-4 mt-6">Financial Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="number"
                  name="finalDecidedAmount"
                  placeholder="Final Amount (₹)"
                  value={agreementForm.finalDecidedAmount}
                  onChange={handleChange}
                  required
                  className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300"
                />
                <input
                  type="number"
                  name="advanceGivenAmount"
                  placeholder="Advance Given (₹)"
                  value={agreementForm.advanceGivenAmount}
                  onChange={handleChange}
                  required
                  className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300"
                />
                <select
                  name="paymentMode"
                  value={agreementForm.paymentMode}
                  onChange={handleChange}
                  className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300"
                >
                  <option value="Cash">Cash</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="NEFT">NEFT</option>
                </select>
                <select
                  name="advanceType"
                  value={agreementForm.advanceType}
                  onChange={handleChange}
                  className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300"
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
                  onChange={handleChange}
                  className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300"
                />
                <input
                  type="date"
                  name="date"
                  value={agreementForm.date}
                  onChange={handleChange}
                  className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300"
                />
              </div>

              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="propertyInspectionRights"
                    checked={agreementForm.propertyInspectionRights}
                    onChange={handleChange}
                    className="w-4 h-4 text-green-600"
                  />
                  <span className="ml-2 text-sm text-gray-700">Property Inspection Rights</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="documentVerificationRights"
                    checked={agreementForm.documentVerificationRights}
                    onChange={handleChange}
                    className="w-4 h-4 text-green-600"
                  />
                  <span className="ml-2 text-sm text-gray-700">Document Verification Rights</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="negotiationAllowed"
                    checked={agreementForm.negotiationAllowed}
                    onChange={handleChange}
                    className="w-4 h-4 text-green-600"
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
              
              <button
                type="button"
                onClick={handleGenerateAgreementPDF}
                className="w-full mt-3 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 flex items-center justify-center gap-2"
              >
                <Download className="h-5 w-5" />
                Generate & Download Agreement PDF
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvanceAgreementMemo;
