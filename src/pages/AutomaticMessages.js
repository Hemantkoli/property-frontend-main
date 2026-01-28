import React, { useState, useEffect } from 'react';
import { Bell, Plus, Edit2, Trash2, Send } from 'lucide-react';

const defaultMessage = {
  festival: '',
  messageStyle: 'Professional',
  messageTemplate: '',
  companyName: 'SOMANING KOLI',
  companyTagline: 'Samarth Developers Pro Pvt. Ltd.',
  companyContact: '',
  sendVia: ['WhatsApp'],
  isActive: true
};

const AutomaticMessages = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [addModal, setAddModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [messageForm, setMessageForm] = useState(defaultMessage);
  const [festivals, setFestivals] = useState([]);
  const [sendingFestival, setSendingFestival] = useState(null);

  const messageStyles = ['Emotional', 'Professional', 'Creative'];
  const channels = ['WhatsApp', 'SMS', 'Email'];

  const messageTemplates = {
    Emotional: {
      Diwali: "Dear Valued Investor, On this auspicious occasion of Diwali, SOMANING KOLI wishes you and your family prosperity, happiness, and success. May this festival of lights illuminate your path to greater heights. 🪔✨",
      'Gudhi Padwa': "Dear Investor, On the occasion of Gudhi Padwa, SOMANING KOLI extends warm wishes for a prosperous new year filled with opportunities and growth. 🌟",
      Holi: "Dear Investor, On this colorful occasion of Holi, we celebrate the vibrant relationship we share with our valued investors. May this festival bring joy and prosperity to your lives. 🎨",
      'New Year': "Dear Investor, As we welcome the new year, SOMANING KOLI expresses gratitude for your trust and looks forward to an even more prosperous year together. 🎉"
    },
    Professional: {
      Diwali: "Season's Greetings! SOMANING KOLI wishes you a Happy Diwali and a prosperous year ahead. Thank you for your continued trust and partnership.",
      'Gudhi Padwa': "Happy Gudhi Padwa! SOMANING KOLI celebrates this new year with renewed commitment to excellence and your success.",
      Holi: "Happy Holi! SOMANING KOLI wishes you happiness and prosperity this festive season.",
      'New Year': "Wishing you a Happy New Year! SOMANING KOLI is excited for the opportunities and growth ahead together with you."
    },
    Creative: {
      Diwali: "✨ DIWALI SPECIAL ✨\n\nDear Valued Investor,\n\nThis Diwali, let's light up success together! 🪔\n\nThank you for being part of the SOMANING KOLI journey. Your trust fuels our growth.\n\n🌟 Wishing you:\n• Prosperity beyond measure\n• Success in all endeavors\n• Joy and happiness\n\nSOMANING KOLI - Building Dreams, Creating Wealth 💎",
      'Gudhi Padwa': "🎊 GUDHI PADWA SPECIAL 🎊\n\nDear Investor,\n\nAs the new year dawns, let's create new opportunities together! 🌅\n\nSOMANING KOLI celebrates this auspicious beginning with you.\n\n✨ This year brings:\n• New possibilities\n• Greater returns\n• Stronger partnerships\n\nSOMANING KOLI - Your Growth Partner 🚀"
    }
  };

  // Fetch festivals
  useEffect(() => {
    fetchFestivals();
    fetchMessages();
  }, []);

  const fetchFestivals = async () => {
    try {
      const res = await fetch('https://property-backend-new.onrender.com/api/automatic-messages/info/dates', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await res.json();
      if (data.success) {
        setFestivals(data.festivals);
      }
    } catch (err) {
      console.error('Error fetching festivals:', err);
    }
  };

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const res = await fetch('https://property-backend-new.onrender.com/api/automatic-messages', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await res.json();
      if (data.success) {
        setMessages(data.messages);
      }
    } catch (err) {
      console.error('Error fetching messages:', err);
    }
    setLoading(false);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name === 'sendVia') {
      setMessageForm(f => ({
        ...f,
        sendVia: checked 
          ? [...f.sendVia, value]
          : f.sendVia.filter(v => v !== value)
      }));
    } else if (name === 'festival') {
      // Find the selected festival to get its date info
      const selectedFestival = festivals.find(f => f.name === value);
      setMessageForm(f => ({
        ...f,
        festival: value,
        festivalDate: selectedFestival ? {
          month: selectedFestival.month,
          date: selectedFestival.date
        } : f.festivalDate,
        messageTemplate: messageTemplates[f.messageStyle]?.[value] || ''
      }));
    } else if (type === 'checkbox') {
      setMessageForm(f => ({ ...f, [name]: checked }));
    } else {
      setMessageForm(f => ({ ...f, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!messageForm.festival) {
      alert('Please select a festival');
      return;
    }
    
    // Ensure festivalDate is included
    const selectedFestival = festivals.find(f => f.name === messageForm.festival);
    if (!selectedFestival && !messageForm.festivalDate) {
      alert('Festival date information is missing. Please select a festival again.');
      return;
    }
    
    try {
      const method = editingId ? 'PUT' : 'POST';
      const url = editingId 
        ? `https://property-backend-new.onrender.com/api/automatic-messages/${editingId}`
        : 'https://property-backend-new.onrender.com/api/automatic-messages';

      // Prepare payload with festivalDate
      const payload = {
        ...messageForm,
        festivalDate: messageForm.festivalDate || (selectedFestival ? {
          month: selectedFestival.month,
          date: selectedFestival.date
        } : null)
      };

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.success) {
        alert('✅ Message saved successfully!');
        fetchMessages();
        setAddModal(false);
        setEditingId(null);
        setMessageForm(defaultMessage);
      } else {
        alert(`❌ Error: ${data.error || 'Failed to save message'}`);
        console.error('Error response:', data);
      }
    } catch (err) {
      console.error('Error saving message:', err);
      alert('❌ Error saving message. Please check console for details.');
    }
  };

  const handleEdit = (message) => {
    setMessageForm(message);
    setEditingId(message._id);
    setAddModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    
    try {
      const res = await fetch(`https://property-backend-new.onrender.com/api/automatic-messages/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await res.json();
      if (data.success) {
        fetchMessages();
      }
    } catch (err) {
      console.error('Error deleting message:', err);
    }
  };

  const handleSendNow = async (festival) => {
    setSendingFestival(festival);
    try {
      const res = await fetch(`https://property-backend-new.onrender.com/api/automatic-messages/send/${festival}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await res.json();
      if (data.success) {
        alert(`✅ Messages sent successfully!\nTotal: ${data.data.sent} recipients`);
        fetchMessages();
      }
    } catch (err) {
      alert('❌ Error sending messages');
      console.error(err);
    }
    setSendingFestival(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Bell className="h-8 w-8 text-blue-600" />
            Automatic Festival Messages
          </h1>
          <p className="text-gray-600">Setup automatic messages for festivals</p>
        </div>
        <button
          onClick={() => {
            setAddModal(true);
            setEditingId(null);
            setMessageForm(defaultMessage);
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 flex items-center gap-2"
        >
          <Plus className="h-5 w-5" />
          Add Message
        </button>
      </div>

      {/* Messages Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {loading ? (
          <div className="text-center py-8 text-gray-500">Loading...</div>
        ) : messages.length === 0 ? (
          <div className="text-center py-8 text-gray-400 lg:col-span-2">
            No automatic messages configured yet.
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg._id} className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{msg.festival}</h3>
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${msg.messageStyle === 'Emotional' ? 'bg-pink-100 text-pink-800' : msg.messageStyle === 'Professional' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}`}>
                    {msg.messageStyle}
                  </span>
                </div>
                <span className={`px-2 py-1 text-xs font-semibold rounded ${msg.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                  {msg.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="space-y-2 mb-4 text-sm">
                <p><strong>Company:</strong> {msg.companyName}</p>
                <p><strong>Channels:</strong> {msg.sendVia.join(', ')}</p>
                <p><strong>Last Sent:</strong> {msg.lastSentDate ? new Date(msg.lastSentDate).toLocaleDateString() : 'Never'}</p>
                <p><strong>Recipients:</strong> {msg.recipientCount || 0}</p>
              </div>

              <p className="text-gray-600 text-sm mb-4 line-clamp-3 whitespace-pre-wrap">{msg.messageTemplate}</p>

              <div className="flex gap-2">
                <button
                  onClick={() => handleSendNow(msg.festival)}
                  disabled={sendingFestival === msg.festival}
                  className="flex-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  Send Now
                </button>
                <button
                  onClick={() => handleEdit(msg)}
                  className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(msg._id)}
                  className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {addModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-0 relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b bg-gradient-to-r from-blue-600 to-blue-700 rounded-t-2xl sticky top-0">
              <h2 className="text-xl font-bold text-white">
                {editingId ? 'Edit' : 'Add'} Festival Message
              </h2>
              <button
                onClick={() => {
                  setAddModal(false);
                  setEditingId(null);
                  setMessageForm(defaultMessage);
                }}
                className="text-white text-2xl hover:bg-white/20 rounded-lg px-2 py-1"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Festival</label>
                  <select
                    name="festival"
                    value={messageForm.festival}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  >
                    <option value="">Select Festival</option>
                    {festivals.map(f => (
                      <option key={f.name} value={f.name}>{f.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Message Style</label>
                  <select
                    name="messageStyle"
                    value={messageForm.messageStyle}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  >
                    {messageStyles.map(style => (
                      <option key={style} value={style}>{style}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Message Template</label>
                <textarea
                  name="messageTemplate"
                  value={messageForm.messageTemplate}
                  onChange={handleChange}
                  required
                  rows="6"
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300 resize-none"
                  placeholder="Enter your message..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
                  <input
                    type="text"
                    name="companyName"
                    value={messageForm.companyName}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Company Tagline</label>
                  <input
                    type="text"
                    name="companyTagline"
                    value={messageForm.companyTagline}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Send Via</label>
                <div className="flex gap-4">
                  {channels.map(channel => (
                    <label key={channel} className="flex items-center">
                      <input
                        type="checkbox"
                        name="sendVia"
                        value={channel}
                        checked={messageForm.sendVia.includes(channel)}
                        onChange={handleChange}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700">{channel}</span>
                    </label>
                  ))}
                </div>
              </div>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={messageForm.isActive}
                  onChange={handleChange}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="ml-2 text-sm text-gray-700">Active</span>
              </label>

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
              >
                {editingId ? 'Update Message' : 'Add Message'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AutomaticMessages;
