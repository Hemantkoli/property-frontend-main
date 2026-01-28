import React, { useState, useEffect } from 'react';
import { MessageSquare, Send, Users, Calendar } from 'lucide-react';

const defaultInvestor = {
  name: '',
  gender: '',
  dob: '',
  anniversary: '',
  mobile: '',
  whatsapp: '',
  email: '',
  address: '',
  city: '',
  state: '',
  pin: '',
  country: '',
  investmentType: '',
  startDate: '',
  nextDueDate: ''
};

const InvestorMessages = () => {
  const [selectedTemplate, setSelectedTemplate] = useState('formal');
  const [selectedFestival, setSelectedFestival] = useState('diwali');
  const [addModal, setAddModal] = useState(false);
  const [investorForm, setInvestorForm] = useState(defaultInvestor);
  const [investors, setInvestors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);

  const templates = {
    formal: {
      diwali: "Dear Valued Investor, On this auspicious occasion of Diwali, SOMANING KOLI – Samarth Developers Pro Pvt. Ltd. wishes you and your family prosperity and happiness. May this festival of lights illuminate your path to success.",
      gudipadwa: "Dear Investor, On the occasion of Gudi Padwa, SOMANING KOLI – Samarth Developers Pro Pvt. Ltd. extends warm wishes for a prosperous new year ahead.",
      shravan: "Dear Valued Partner, During this holy month of Shravan, SOMANING KOLI – Samarth Developers Pro Pvt. Ltd. wishes you divine blessings and continued success."
    },
    emotional: {
      diwali: "Dear Friends, This Diwali, our hearts are filled with gratitude for your trust in SOMANING KOLI – Samarth Developers Pro Pvt. Ltd. May the light of diyas bring joy to your homes.",
      gudipadwa: "Dear Family, As we celebrate Gudi Padwa together, SOMANING KOLI – Samarth Developers Pro Pvt. Ltd. feels blessed to have you as part of our journey.",
      shravan: "Dear Beloved Investors, In this sacred month of Shravan, may Lord Shiva bless you with peace and prosperity. - SOMANING KOLI – Samarth Developers Pro Pvt. Ltd."
    },
    professional: {
      diwali: "Season's Greetings from SOMANING KOLI – Samarth Developers Pro Pvt. Ltd. Wishing you a Happy Diwali and a profitable year ahead.",
      gudipadwa: "Happy Gudi Padwa from SOMANING KOLI – Samarth Developers Pro Pvt. Ltd. May this new year bring new opportunities and growth.",
      shravan: "Warm wishes for Shravan month from SOMANING KOLI – Samarth Developers Pro Pvt. Ltd. May this period bring peace and prosperity."
    }
  };


  const handleInvestorChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setInvestorForm((f) => ({ ...f, [name]: files[0] }));
    } else {
      setInvestorForm((f) => ({ ...f, [name]: value }));
    }
  };

  // Load investors from backend
  useEffect(() => {
    fetchInvestors();
  }, []);

  const fetchInvestors = async () => {
    setLoading(true);
    try {
      const res = await fetch('https://property-backend-new.onrender.com/api/investors', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await res.json();
      if (data.success) {
        setInvestors(data.investors);
      }
    } catch (err) {
      // Optionally show error
    }
    setLoading(false);
  };

  const handleAddInvestor = async (e) => {
    e.preventDefault();
    // Remove photo and other empty fields from payload
    const payload = { ...investorForm };
    delete payload.photo;
    try {
      const res = await fetch('https://property-backend-new.onrender.com/api/investors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setInvestorForm(defaultInvestor);
        setAddModal(false);
        fetchInvestors();
        alert('✅ Investor added successfully!');
      } else {
        alert('❌ Error: ' + (data.error || 'Failed to add investor'));
      }
    } catch (err) {
      console.error('Error:', err);
      alert('❌ Error adding investor: ' + err.message);
    }
  };

  const handleSendToAll = async () => {
    if (investors.length === 0) {
      alert('⚠️ No investors available to send messages to');
      return;
    }

    if (!window.confirm(`Are you sure you want to send this ${selectedFestival} message to all ${investors.length} investors?`)) {
      return;
    }

    setSending(true);
    try {
      const message = templates[selectedTemplate][selectedFestival];
      const investorIds = investors.map(inv => inv._id);

      const res = await fetch('https://property-backend-new.onrender.com/api/investors/message/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          investorIds,
          message,
          festival: selectedFestival
        })
      });

      const data = await res.json();
      if (data.success) {
        alert(`✅ Message sent successfully to ${data.investors?.length || investors.length} investors!`);
      } else {
        alert('❌ Error: ' + (data.error || 'Failed to send messages'));
      }
    } catch (err) {
      console.error('Error sending messages:', err);
      alert('❌ Error sending messages: ' + err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Investor Messages</h1>
          <p className="text-gray-600">Manage and send festival greetings to investors</p>
        </div>
        <button
          className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700"
          onClick={() => setAddModal(true)}
        >
          + Add Investor
        </button>
      </div>

      {/* Investor Contact List - Table Format */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b">
          <h3 className="text-lg font-semibold text-gray-900">📋 Investor Contact List</h3>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading investors...</div>
          ) : investors.length === 0 ? (
            <div className="text-center py-8 text-gray-400">No investors found. Click "Add Investor" to get started.</div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Mobile</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">City</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Investment Type</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Start Date</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {investors.map((investor, index) => (
                  <tr key={investor._id || index} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 text-sm text-gray-900 font-medium">{investor.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{investor.mobile}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{investor.email || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{investor.city || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{investor.investmentType || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {investor.startDate ? new Date(investor.startDate).toLocaleDateString() : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Message Composer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Compose Message</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Festival</label>
              <select 
                value={selectedFestival}
                onChange={(e) => setSelectedFestival(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
              >
                <option value="diwali">Diwali</option>
                <option value="gudipadwa">Gudi Padwa</option>
                <option value="shravan">Shravan</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Message Type</label>
              <div className="flex space-x-4">
                {['formal', 'emotional', 'professional'].map((type) => (
                  <label key={type} className="flex items-center">
                    <input
                      type="radio"
                      value={type}
                      checked={selectedTemplate === type}
                      onChange={(e) => setSelectedTemplate(e.target.value)}
                      className="mr-2"
                    />
                    <span className="capitalize">{type}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Message Preview</label>
              <textarea
                value={templates[selectedTemplate][selectedFestival]}
                readOnly
                rows={6}
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
              />
            </div>

            <button 
              onClick={handleSendToAll}
              disabled={sending || investors.length === 0}
              className="w-full flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sending ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Sending...
                </>
              ) : (
                <>
                  <Send className="h-5 w-5 mr-2" />
                  Send to All Investors ({investors.length})
                </>
              )}
            </button>
          </div>
        </div>

        {/* Message History */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Recent Messages</h3>
          
          <div className="space-y-4">
            <div className="border-l-4 border-green-500 pl-4 py-2">
              <div className="flex items-center justify-between">
                <span className="font-medium text-gray-900">Diwali Greetings</span>
                <span className="text-xs text-gray-500">Oct 24, 2024</span>
              </div>
              <p className="text-sm text-gray-600">Formal message sent to 45 investors</p>
              <div className="flex items-center mt-2 text-xs text-gray-500">
                <Users className="h-3 w-3 mr-1" />
                45 recipients
              </div>
            </div>

            <div className="border-l-4 border-blue-500 pl-4 py-2">
              <div className="flex items-center justify-between">
                <span className="font-medium text-gray-900">Gudi Padwa Wishes</span>
                <span className="text-xs text-gray-500">Mar 22, 2024</span>
              </div>
              <p className="text-sm text-gray-600">Emotional message sent to 42 investors</p>
              <div className="flex items-center mt-2 text-xs text-gray-500">
                <Users className="h-3 w-3 mr-1" />
                42 recipients
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Investor Modal */}
      {addModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-0 relative">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-green-600 to-emerald-500 rounded-t-2xl">
              <h2 className="text-xl font-bold text-white">Add Investor</h2>
              <button className="text-white text-2xl hover:bg-white/20 rounded-lg px-2 py-1" onClick={() => setAddModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleAddInvestor} className="space-y-6 p-6 max-h-[70vh] overflow-y-auto">
              {/* Personal Info */}
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                <h3 className="font-semibold mb-3 text-green-700 flex items-center">👤 Personal Info</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input name="name" value={investorForm.name} onChange={handleInvestorChange} required className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300 focus:border-green-500" placeholder="Name" />
                  <select name="gender" value={investorForm.gender} onChange={handleInvestorChange} required className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300 focus:border-green-500">
                    <option value="">Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                  <input name="dob" type="date" value={investorForm.dob} onChange={handleInvestorChange} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300 focus:border-green-500" placeholder="DOB" />
                  <input name="anniversary" type="date" value={investorForm.anniversary} onChange={handleInvestorChange} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300 focus:border-green-500" placeholder="Anniversary (Optional)" />
                </div>
              </div>
              {/* Contact */}
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                <h3 className="font-semibold mb-3 text-green-700 flex items-center">📱 Contact</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input name="mobile" value={investorForm.mobile} onChange={handleInvestorChange} required className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300 focus:border-green-500" placeholder="Mobile Number" />
                  <input name="whatsapp" value={investorForm.whatsapp} onChange={handleInvestorChange} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300 focus:border-green-500" placeholder="WhatsApp Number" />
                  <input name="email" type="email" value={investorForm.email} onChange={handleInvestorChange} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300 focus:border-green-500" placeholder="Email" />
                </div>
              </div>
              {/* Location */}
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                <h3 className="font-semibold mb-3 text-green-700 flex items-center">📍 Location</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input name="address" value={investorForm.address} onChange={handleInvestorChange} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300 focus:border-green-500" placeholder="Address" />
                  <input name="city" value={investorForm.city} onChange={handleInvestorChange} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300 focus:border-green-500" placeholder="City" />
                  <input name="state" value={investorForm.state} onChange={handleInvestorChange} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300 focus:border-green-500" placeholder="State" />
                  <input name="pin" value={investorForm.pin} onChange={handleInvestorChange} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300 focus:border-green-500" placeholder="Pin Code" />
                  <input name="country" value={investorForm.country} onChange={handleInvestorChange} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300 focus:border-green-500" placeholder="Country" />
                </div>
              </div>
              {/* Investment Details */}
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                <h3 className="font-semibold mb-3 text-green-700 flex items-center">💼 Investment Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <select name="investmentType" value={investorForm.investmentType} onChange={handleInvestorChange} required className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300 focus:border-green-500">
                    <option value="">Investment Type</option>
                    <option>Mutual Fund</option>
                    <option>SIP</option>
                    <option>Property</option>
                    <option>FD</option>
                    <option>LIC</option>
                    <option>Other</option>
                  </select>
                  <input name="startDate" type="date" value={investorForm.startDate} onChange={handleInvestorChange} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300 focus:border-green-500" placeholder="Start Date" />
                  <input name="nextDueDate" type="date" value={investorForm.nextDueDate} onChange={handleInvestorChange} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-300 focus:border-green-500" placeholder="Next Due Date" />
                </div>
              </div>
              <button type="submit" className="w-full py-3 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 text-lg mt-2">Add Investor</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InvestorMessages;