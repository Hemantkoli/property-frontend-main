import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Plus, Download, Edit, Trash2, User, Users, Building, IndianRupee, Camera, Loader2, Eye, X, Calculator, TrendingUp, FileText, DollarSign, Target } from 'lucide-react';
import { generatePDFfromHTML } from '../services/receiptPdfGenerator';

const AgentCommission = () => {
  const { t } = useLanguage();
  const [showAddForm, setShowAddForm] = useState(false);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [salesData, setSalesData] = useState([]);
  const [commissionCalculations, setCommissionCalculations] = useState({});
  const [showCommissionCalculator, setShowCommissionCalculator] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    bankAccount: '',
    ifscCode: '',
    bankName: '',
    commissionRate: '',
    photo: null,
    signature: null
  });

  // Fetch agents and sales data from backend
  useEffect(() => {
    fetchAgents();
    fetchSalesData();
  }, []);

  // Calculate commissions when sales data changes
  useEffect(() => {
    if (salesData.length > 0 && agents.length > 0) {
      calculateCommissions();
    }
  }, [salesData, agents]);

  const fetchSalesData = async () => {
    try {
      const response = await fetch('https://property-backend-new.onrender.com/api/plots', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          // Filter plots that are sold and have agent assigned
          const soldPlots = data.plots.filter(plot => plot.status === 'Sold' && plot.agentId);
          setSalesData(soldPlots);
        }
      }
    } catch (error) {
      console.error('Error fetching sales data:', error);
    }
  };

  // Auto-calculate commission for each agent based on their sales
  const calculateCommissions = () => {
    const calculations = {};
    
    agents.forEach(agent => {
      const agentSales = salesData.filter(sale => 
        sale.agentId === agent.id || sale.agentId === agent._id
      );
      
      let totalSales = 0;
      let totalCommission = 0;
      let paidCommission = 0;
      let pendingCommission = 0;
      
      agentSales.forEach(sale => {
        const saleAmount = sale.salePrice || sale.purchasePrice || 0;
        const commission = (saleAmount * agent.commissionRate) / 100;
        
        totalSales += saleAmount;
        totalCommission += commission;
        
        // Check if commission is paid (from payments or commission records)
        if (sale.commissionPaid) {
          paidCommission += commission;
        } else {
          pendingCommission += commission;
        }
      });
      
      calculations[agent.id || agent._id] = {
        totalSales,
        totalCommission,
        paidCommission,
        pendingCommission,
        salesCount: agentSales.length,
        agentSales
      };
    });
    
    setCommissionCalculations(calculations);
  };

  // Get commission data for specific agent
  const getAgentCommissionData = (agentId) => {
    return commissionCalculations[agentId] || {
      totalSales: 0,
      totalCommission: 0,
      paidCommission: 0,
      pendingCommission: 0,
      salesCount: 0,
      agentSales: []
    };
  };

  const fetchAgents = async () => {
    try {
      // Clear error state immediately when retrying
      setError(null);
      setLoading(true);
      
      const response = await fetch('https://property-backend-new.onrender.com/api/agents', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch agents: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // Log the response structure for debugging
      console.log('📋 API Response structure:', {
        hasSuccess: 'success' in data,
        hasAgents: 'agents' in data,
        hasData: 'data' in data,
        isArray: Array.isArray(data),
        responseKeys: Object.keys(data),
        fullResponse: data
      });
      
      // Handle different response formats
      let agentsList = [];
      
      if (data.success && data.agents) {
        // Standard format: { success: true, agents: [...] }
        agentsList = Array.isArray(data.agents) ? data.agents : [];
        console.log('✅ Using data.agents format, found', agentsList.length, 'agents');
      } else if (Array.isArray(data)) {
        // Direct array format: [...]
        agentsList = data;
        console.log('✅ Using direct array format, found', agentsList.length, 'agents');
      } else if (data.data && Array.isArray(data.data)) {
        // Nested format: { data: [...] }
        agentsList = data.data;
        console.log('✅ Using data.data format, found', agentsList.length, 'agents');
      } else if (data.agents && Array.isArray(data.agents)) {
        // Format without success flag: { agents: [...] }
        agentsList = data.agents;
        console.log('✅ Using data.agents (no success flag), found', agentsList.length, 'agents');
      } else {
        // Unknown format, try to extract any array from the response
        console.warn('⚠️ Unknown response format, attempting to extract agents...');
        const possibleArrays = Object.values(data).filter(Array.isArray);
        if (possibleArrays.length > 0) {
          agentsList = possibleArrays[0];
          console.log('✅ Extracted array from response, found', agentsList.length, 'agents');
        } else {
          throw new Error('Invalid response format: No agents array found');
        }
      }
      
      // Update state with the agents list
      setAgents(agentsList);
      setError(null);
      console.log('✅ Successfully loaded', agentsList.length, 'agents');
      
    } catch (error) {
      console.error('❌ Error fetching agents:', error);
      setError(error.message);
      setAgents([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Handle file uploads - convert to base64
  const handleFileChange = (e) => {
    const { name, files } = e.target;
    
    if (files && files[0]) {
      const file = files[0];
      const reader = new FileReader();
      
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          [name]: reader.result // base64 string
        }));
        console.log(`✅ ${name} loaded:`, file.name);
      };
      
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const agentId = selectedAgent?.id || selectedAgent?._id;
      const isEditFlow = isEditing && agentId;
      const url = isEditFlow ? `https://property-backend-new.onrender.com/api/agents/${agentId}` : 'https://property-backend-new.onrender.com/api/agents';
      const method = isEditFlow ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          ...formData,
          commissionRate: parseFloat(formData.commissionRate)
        })
      });
      
      // Check if HTTP response is successful
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: `HTTP ${response.status}: ${response.statusText}` }));
        throw new Error(errorData.message || `Failed to ${isEditFlow ? 'update' : 'add'} agent`);
      }
      
      const data = await response.json();
      console.log('📋 Agent submission response:', data);
      
      // If HTTP response is OK, refresh the list regardless of data.success
      // This handles cases where API returns success but without data.success flag
      if (response.ok) {
        console.log('✅ Agent saved successfully, refreshing list...');
        
        // Refresh agents list
        await fetchAgents();
        
        // Also refresh sales data for commission calculations
        await fetchSalesData();
        
        // Reset form
        setFormData({
          name: '',
          phone: '',
          email: '',
          address: '',
          bankAccount: '',
          ifscCode: '',
          bankName: '',
          commissionRate: '',
          photo: null,
          signature: null
        });
        setIsEditing(false);
        setSelectedAgent(null);
        setShowAddForm(false);
        
        // Show success message
        const successMessage = isEditFlow ? '✅ Agent updated successfully!' : '✅ Agent added successfully!';
        alert(successMessage);
        console.log('✅ Agent list refreshed after', isEditFlow ? 'update' : 'addition');
      } else if (data.message) {
        // If response is not OK but has a message, show it
        alert('❌ Error: ' + data.message);
      }
      
    } catch (error) {
      console.error('❌ Error adding/updating agent:', error);
      alert('❌ Failed to ' + (isEditing ? 'update' : 'add') + ' agent: ' + error.message);
    }
  };

  const viewAgent = (agent) => {
    setSelectedAgent(agent);
    setShowViewModal(true);
  };

  const editAgent = (agent) => {
    setSelectedAgent(agent);
    setIsEditing(true);
    setFormData({
      name: agent.name || '',
      phone: agent.phone || '',
      email: agent.email || '',
      address: agent.address || '',
      bankAccount: agent.bankAccount || '',
      ifscCode: agent.ifscCode || '',
      bankName: agent.bankName || '',
      commissionRate: agent.commissionRate?.toString() || '',
      photo: agent.photo || null,
      signature: agent.signature || null,
    });
    setShowAddForm(true);
  };

  const deleteAgent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this agent?')) {
      return;
    }
    
    try {
      // Validate ID before making the request
      if (!id) {
        throw new Error('Agent ID is missing');
      }
      
      console.log('🗑️ Deleting agent with ID:', id);
      const response = await fetch(`https://property-backend-new.onrender.com/api/agents/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      // Check if HTTP response is successful
      if (!response.ok) {
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch (e) {
          // If response is not JSON, use the status text
          const text = await response.text().catch(() => '');
          if (text) errorMessage = text;
        }
        throw new Error(errorMessage);
      }
      
      // Parse response (might be empty for DELETE requests)
      let data = {};
      try {
        const responseText = await response.text();
        if (responseText) {
          data = JSON.parse(responseText);
        }
      } catch (e) {
        // If response is empty or not JSON, that's fine for DELETE
        console.log('📋 No response body (this is normal for DELETE)');
      }
      
      console.log('📋 Agent deletion response:', data);
      console.log('✅ Agent deleted successfully, refreshing list...');
      
      // Refresh the list after successful deletion
      await fetchAgents();
      await fetchSalesData(); // Also refresh sales data for commission calculations
      
      alert('✅ Agent deleted successfully!');
      console.log('✅ Agent list refreshed after deletion');
      
    } catch (error) {
      console.error('❌ Error deleting agent:', error);
      alert('❌ Failed to delete agent: ' + error.message);
    }
  };

  const generateCommissionMemo = async (agent) => {
    const memoHTML = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Commission Memo - ${agent.name}</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            max-width: 900px;
            margin: 20px auto;
            padding: 30px;
            background: white;
        }
        .header {
            text-align: center;
            border-bottom: 3px solid #4F46E5;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .header h1 {
            color: #4F46E5;
            margin: 0;
            font-size: 28px;
        }
        .agent-details {
            display: grid;
            grid-template-columns: 150px 1fr;
            gap: 30px;
            margin-bottom: 30px;
            padding: 20px;
            background: #F9FAFB;
            border-radius: 10px;
        }
        .agent-photo {
            width: 150px;
            height: 150px;
            border: 3px solid #4F46E5;
            border-radius: 10px;
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #F3F4F6;
        }
        .agent-photo img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
        .agent-info {
            display: flex;
            flex-direction: column;
            justify-content: center;
        }
        .info-row {
            display: flex;
            padding: 8px 0;
            border-bottom: 1px solid #E5E7EB;
        }
        .info-label {
            font-weight: 600;
            color: #4B5563;
            width: 200px;
        }
        .info-value {
            color: #1F2937;
            flex: 1;
        }
        .bank-details {
            background: linear-gradient(135deg, #059669 0%, #047857 100%);
            color: white;
            padding: 20px;
            border-radius: 10px;
            margin: 30px 0;
        }
        .bank-details h3 {
            margin: 0 0 15px 0;
            font-size: 18px;
        }
        .bank-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
        }
        .bank-item {
            background: rgba(255, 255, 255, 0.15);
            padding: 12px;
            border-radius: 8px;
        }
        .bank-label {
            font-size: 11px;
            opacity: 0.9;
            margin-bottom: 5px;
        }
        .bank-value {
            font-size: 16px;
            font-weight: bold;
        }
        .commission-summary {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 20px;
            margin: 30px 0;
        }
        .commission-card {
            background: #F9FAFB;
            padding: 20px;
            border-radius: 10px;
            border-left: 4px solid #4F46E5;
            text-align: center;
        }
        .commission-label {
            font-size: 12px;
            color: #6B7280;
            text-transform: uppercase;
            font-weight: 600;
            margin-bottom: 10px;
        }
        .commission-amount {
            font-size: 28px;
            font-weight: bold;
            color: #1F2937;
        }
        .commission-card.pending {
            border-left-color: #F59E0B;
        }
        .commission-card.pending .commission-amount {
            color: #F59E0B;
        }
        .commission-card.paid {
            border-left-color: #10B981;
        }
        .commission-card.paid .commission-amount {
            color: #10B981;
        }
        .signature-section {
            margin-top: 50px;
            padding-top: 30px;
            border-top: 2px solid #E5E7EB;
        }
        .signature-box {
            width: 300px;
            height: 120px;
            margin: 20px auto;
            border: 2px dashed #9CA3AF;
            border-radius: 8px;
            padding: 15px;
            background: white;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .signature-box img {
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
        }
        .footer {
            margin-top: 40px;
            text-align: center;
            color: #6B7280;
            font-size: 12px;
            border-top: 2px solid #E5E7EB;
            padding-top: 20px;
        }
        @media print {
            body { margin: 0; padding: 20px; }
            .no-print { display: none; }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>🧑‍💼 AGENT COMMISSION MEMO</h1>
        <p style="color: #6B7280; margin: 5px 0;">SOMANING KOLI - Samarth Developers Pro Pvt. Ltd.</p>
        <p style="color: #6B7280; margin: 5px 0; font-size: 12px;">Property Deal Agent Commission Details</p>
    </div>

    <div class="agent-details">
        <div class="agent-photo">
            ${agent.photo ? `<img src="${agent.photo}" alt="Agent Photo">` : '<div style="color: #9CA3AF; font-size: 60px;">👤</div>'}
        </div>
        <div class="agent-info">
            <div class="info-row">
                <div class="info-label">Agent Name:</div>
                <div class="info-value" style="font-size: 20px; font-weight: bold;">${agent.name}</div>
            </div>
            <div class="info-row">
                <div class="info-label">Phone Number:</div>
                <div class="info-value">${agent.phone}</div>
            </div>
            ${agent.email ? `
            <div class="info-row">
                <div class="info-label">Email:</div>
                <div class="info-value">${agent.email}</div>
            </div>` : ''}
            ${agent.address ? `
            <div class="info-row">
                <div class="info-label">Address:</div>
                <div class="info-value">${agent.address}</div>
            </div>` : ''}
            <div class="info-row">
                <div class="info-label">Commission Rate:</div>
                <div class="info-value" style="font-weight: bold; color: #4F46E5;">${agent.commissionRate}%</div>
            </div>
            <div class="info-row">
                <div class="info-label">Total Plots Handled:</div>
                <div class="info-value">${agent.plots?.length || 0} plots</div>
            </div>
        </div>
    </div>

    <div class="bank-details">
        <h3>🏦 BANK DETAILS FOR COMMISSION PAYMENT</h3>
        <div class="bank-grid">
            <div class="bank-item">
                <div class="bank-label">Account Holder Name</div>
                <div class="bank-value">${agent.name}</div>
            </div>
            <div class="bank-item">
                <div class="bank-label">Bank Name</div>
                <div class="bank-value">${agent.bankName || 'Not Provided'}</div>
            </div>
            <div class="bank-item">
                <div class="bank-label">Account Number</div>
                <div class="bank-value">${agent.bankAccount || 'Not Provided'}</div>
            </div>
            <div class="bank-item">
                <div class="bank-label">IFSC Code</div>
                <div class="bank-value">${agent.ifscCode || 'Not Provided'}</div>
            </div>
        </div>
    </div>

    <div class="commission-summary">
        <div class="commission-card">
            <div class="commission-label">Total Commission</div>
            <div class="commission-amount">₹${(agent.totalCommission || 0).toLocaleString('en-IN')}</div>
        </div>
        <div class="commission-card paid">
            <div class="commission-label">Paid Commission</div>
            <div class="commission-amount">₹${(agent.paidCommission || 0).toLocaleString('en-IN')}</div>
        </div>
        <div class="commission-card pending">
            <div class="commission-label">Pending Commission</div>
            <div class="commission-amount">₹${(agent.pendingCommission || 0).toLocaleString('en-IN')}</div>
        </div>
    </div>

    <div class="signature-section">
        <div style="text-align: center; margin-bottom: 10px; font-weight: 600; color: #4B5563;">
            Agent Digital Signature
        </div>
        <div class="signature-box">
            ${agent.signature ? `<img src="${agent.signature}" alt="Agent Signature">` : '<div style="color: #9CA3AF;">✍️ No Signature</div>'}
        </div>
        <div style="text-align: center; margin-top: 20px;">
            <div style="font-weight: 600;">${agent.name}</div>
            <div style="color: #6B7280; font-size: 14px;">Authorized Agent</div>
        </div>
    </div>

    <div class="footer">
        <p><strong>SOMANING KOLI - Samarth Developers Pro Pvt. Ltd.</strong></p>
        <p>This is a digitally generated commission memo</p>
        <p>Generated on: ${new Date().toLocaleString('en-IN')}</p>
        <p style="margin-top: 20px; font-size: 10px;">
            This document is generated electronically for commission record purposes
        </p>
    </div>

    <div class="no-print" style="text-align: center; margin-top: 30px;">
        <button onclick="window.print()" style="background: #4F46E5; color: white; padding: 12px 30px; border: none; border-radius: 8px; font-size: 16px; cursor: pointer; font-weight: 600;">
            🖨️ Print Memo
        </button>
    </div>
</body>
</html>
    `;
    
    // Generate PDF instead of HTML download
    await generatePDFfromHTML(memoHTML, `Agent_Commission_Memo_${agent.name}_${Date.now()}.pdf`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('agentCommissionTitle')}</h1>
          <p className="text-gray-600">{t('agentCommissionDesc')}</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowCommissionCalculator(true)}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Calculator className="h-5 w-5 mr-2" />
            Calculator
          </button>
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <Plus className="h-5 w-5 mr-2" />
            {t('addNewAgent')}
          </button>
        </div>
      </div>

      {/* Summary Cards with Gradient Design */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-5 border border-blue-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">{t('totalAgents')}</p>
              <p className="text-2xl font-bold text-blue-900 mt-1">{agents.length}</p>
            </div>
            <User className="h-10 w-10 text-blue-300" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-5 border border-green-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-green-600 uppercase tracking-wide">Sales Volume</p>
              <p className="text-2xl font-bold text-green-900 mt-1">₹{(Object.values(commissionCalculations).reduce((sum, calc) => sum + calc.totalSales, 0) / 100000).toFixed(1)}L</p>
            </div>
            <TrendingUp className="h-10 w-10 text-green-300" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-5 border border-purple-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-purple-600 uppercase tracking-wide">Total Commission</p>
              <p className="text-2xl font-bold text-purple-900 mt-1">₹{(Object.values(commissionCalculations).reduce((sum, calc) => sum + calc.totalCommission, 0) / 100000).toFixed(1)}L</p>
            </div>
            <IndianRupee className="h-10 w-10 text-purple-300" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-cyan-50 to-cyan-100 rounded-xl p-5 border border-cyan-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-cyan-600 uppercase tracking-wide">Paid Commission</p>
              <p className="text-2xl font-bold text-cyan-900 mt-1">₹{(Object.values(commissionCalculations).reduce((sum, calc) => sum + calc.paidCommission, 0) / 100000).toFixed(1)}L</p>
            </div>
            <DollarSign className="h-10 w-10 text-cyan-300" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-5 border border-orange-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-orange-600 uppercase tracking-wide">Pending</p>
              <p className="text-2xl font-bold text-orange-900 mt-1">₹{(Object.values(commissionCalculations).reduce((sum, calc) => sum + calc.pendingCommission, 0) / 100000).toFixed(1)}L</p>
            </div>
            <Target className="h-10 w-10 text-orange-300" />
          </div>
        </div>
      </div>

      {/* Agent List */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-100">
        <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Users className="h-5 w-5 text-green-600 mr-2" />
              Agent List
            </h3>
            <button className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
              <Download className="h-5 w-5 mr-2" />
              Export
            </button>
          </div>
        </div>
        
        {loading ? (
          <div className="p-16 text-center">
            <div className="inline-block mb-4">
              <Loader2 className="h-12 w-12 animate-spin text-green-600" />
            </div>
            <p className="text-gray-600 font-medium">Loading agents...</p>
          </div>
        ) : error ? (
          <div className="p-12 text-center">
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 inline-block">
              <p className="text-red-700 font-medium mb-4">⚠️ {error}</p>
              <button 
                onClick={fetchAgents}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Retry
              </button>
            </div>
          </div>
        ) : agents.length === 0 ? (
          <div className="p-16 text-center">
            <div className="bg-gray-50 rounded-lg py-12 border border-gray-200">
              <User className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium text-gray-900 mb-2">No agents added yet</p>
              <p className="text-sm text-gray-600 mb-6">Add your first agent to start tracking commissions</p>
              <button 
                onClick={() => setShowAddForm(true)}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors inline-flex items-center"
              >
                <Plus className="h-5 w-5 mr-2" />
                Add First Agent
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Agent Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact Info
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Bank Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Commission
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {agents.map((agent) => {
                const commissionData = getAgentCommissionData(agent.id || agent._id);
                return (
                  <tr key={agent.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0">
                          {agent.photo ? (
                            <img 
                              src={agent.photo} 
                              alt={agent.name} 
                              className="h-10 w-10 rounded-full object-cover border-2 border-primary-200"
                            />
                          ) : (
                            <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                              <User className="h-6 w-6 text-primary-600" />
                            </div>
                          )}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{agent.name}</div>
                          <div className="text-sm text-gray-500">Rate: {agent.commissionRate}%</div>
                          <div className="text-xs text-gray-400">Sales: {commissionData.salesCount} plots</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{agent.phone}</div>
                      <div className="text-sm text-gray-500">{agent.email}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{agent.bankAccount}</div>
                      <div className="text-sm text-gray-500">{agent.ifscCode}</div>
                      <div className="text-xs text-gray-400">{agent.bankName}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="space-y-1">
                        <div className="text-sm font-medium text-gray-900">
                          Sales: ₹{commissionData.totalSales.toLocaleString()}
                        </div>
                        <div className="text-sm font-medium text-blue-600">
                          Total: ₹{commissionData.totalCommission.toLocaleString()}
                        </div>
                        <div className="text-sm text-green-600">
                          Paid: ₹{commissionData.paidCommission.toLocaleString()}
                        </div>
                        {commissionData.pendingCommission > 0 && (
                          <div className="text-sm text-orange-600">
                            Pending: ₹{commissionData.pendingCommission.toLocaleString()}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => viewAgent({...agent, ...commissionData})}
                          className="text-green-600 hover:text-green-900 p-1 hover:bg-green-50 rounded"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => generateCommissionMemo({...agent, ...commissionData})}
                          className="text-blue-600 hover:text-blue-900 p-1 hover:bg-blue-50 rounded"
                          title="Generate Commission Report"
                        >
                          <FileText className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => editAgent(agent)}
                          className="text-indigo-600 hover:text-indigo-900 p-1 hover:bg-indigo-50 rounded" 
                          title="Edit Agent"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => deleteAgent(agent.id || agent._id)}
                          className="text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded" 
                          title="Delete Agent"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        )}
      </div>

      {/* Add Agent Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[95vh] overflow-hidden">
            {/* Header */}
            <div className="relative bg-gradient-to-r from-green-600 to-green-700 px-6 py-6 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="bg-white bg-opacity-20 p-2 rounded-lg">
                    <User className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">{isEditing ? 'Edit Agent' : 'Add New Agent'}</h2>
                    <p className="text-green-100 text-sm">Create a comprehensive agent profile with commission details</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAddForm(false)}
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
                    <User className="h-5 w-5 text-green-600 mr-2" />
                    Basic Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Agent Name *
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        placeholder="Enter agent's full name"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        placeholder="Enter phone number"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        placeholder="Enter email address"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Commission Rate (%) *
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={formData.commissionRate}
                        onChange={(e) => setFormData({...formData, commissionRate: e.target.value})}
                        placeholder="e.g., 5.5"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                        required
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Address
                      </label>
                      <textarea
                        value={formData.address}
                        onChange={(e) => setFormData({...formData, address: e.target.value})}
                        rows={3}
                        placeholder="Enter complete address"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* Banking Details Section */}
                <div className="bg-blue-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Building className="h-5 w-5 text-blue-600 mr-2" />
                    Banking Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Bank Account Number *
                      </label>
                      <input
                        type="text"
                        value={formData.bankAccount}
                        onChange={(e) => setFormData({...formData, bankAccount: e.target.value})}
                        placeholder="Enter account number"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        IFSC Code *
                      </label>
                      <input
                        type="text"
                        value={formData.ifscCode}
                        onChange={(e) => setFormData({...formData, ifscCode: e.target.value})}
                        placeholder="Enter IFSC code"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Bank Name
                      </label>
                      <input
                        type="text"
                        value={formData.bankName}
                        onChange={handleInputChange}
                        name="bankName"
                        placeholder="e.g., State Bank of India"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* Photo & Signature Section */}
                <div className="bg-purple-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Camera className="h-5 w-5 text-purple-600 mr-2" />
                    Photo & Signature
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Agent Photo
                      </label>
                      <input
                        type="file"
                        name="photo"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
                      />
                      {formData.photo && (
                        <div className="mt-4 flex justify-center">
                          <img 
                            src={formData.photo} 
                            alt="Agent preview" 
                            className="w-24 h-24 object-cover rounded-lg border-2 border-purple-200 shadow-sm"
                          />
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Digital Signature
                      </label>
                      <input
                        type="file"
                        name="signature"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
                      />
                      {formData.signature && (
                        <div className="mt-4 flex justify-center">
                          <img 
                            src={formData.signature} 
                            alt="Signature Preview" 
                            className="w-32 h-16 object-contain rounded border-2 border-purple-200 bg-white p-2 shadow-sm"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium shadow-sm"
                  >
                    {isEditing ? 'Update Agent' : 'Add Agent'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* View Agent Modal */}
      {showViewModal && selectedAgent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header with Agent Photo */}
            <div className="relative bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-8 text-white rounded-t-2xl">
              <button 
                onClick={() => { setShowViewModal(false); setSelectedAgent(null); }} 
                className="absolute top-4 right-4 text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
              
              {/* Agent Photo - Centered at top */}
              <div className="flex flex-col items-center text-center">
                <div className="mb-4">
                  {selectedAgent.photo ? (
                    <img 
                      src={selectedAgent.photo} 
                      alt="Agent" 
                      className="w-24 h-24 object-cover rounded-full border-4 border-white shadow-lg" 
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-white bg-opacity-20 flex items-center justify-center border-4 border-white">
                      <User className="h-12 w-12 text-white" />
                    </div>
                  )}
                </div>
                <h3 className="text-2xl font-bold">{selectedAgent.name}</h3>
                <p className="text-blue-100">Agent ID: {selectedAgent.id || selectedAgent._id}</p>
              </div>
            </div>

            {/* Agent Details Content */}
            <div className="p-6 space-y-6">
              {/* Contact Information */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <User className="h-5 w-5 mr-2 text-blue-600" />
                  Contact Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <div className="text-sm text-gray-500">Phone Number</div>
                    <div className="font-medium text-gray-900 text-lg">{selectedAgent.phone}</div>
                  </div>
                  {selectedAgent.email && (
                    <div className="space-y-1">
                      <div className="text-sm text-gray-500">Email Address</div>
                      <div className="font-medium text-gray-900">{selectedAgent.email}</div>
                    </div>
                  )}
                  {selectedAgent.address && (
                    <div className="space-y-1 md:col-span-2">
                      <div className="text-sm text-gray-500">Address</div>
                      <div className="font-medium text-gray-900">{selectedAgent.address}</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Commission Details */}
              <div className="bg-green-50 rounded-xl p-4">
                <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <IndianRupee className="h-5 w-5 mr-2 text-green-600" />
                  Commission Details
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-3 bg-white rounded-lg">
                    <div className="text-sm text-gray-500">Commission Rate</div>
                    <div className="text-2xl font-bold text-green-600">{selectedAgent.commissionRate}%</div>
                  </div>
                  <div className="text-center p-3 bg-white rounded-lg">
                    <div className="text-sm text-gray-500">Total Commission</div>
                    <div className="text-xl font-bold text-gray-900">₹{selectedAgent.totalCommission?.toLocaleString() || '0'}</div>
                  </div>
                  <div className="text-center p-3 bg-white rounded-lg">
                    <div className="text-sm text-gray-500">Pending Payment</div>
                    <div className="text-xl font-bold text-orange-600">₹{selectedAgent.pendingCommission?.toLocaleString() || '0'}</div>
                  </div>
                </div>
              </div>

              {/* Banking Information */}
              <div className="bg-blue-50 rounded-xl p-4">
                <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Building className="h-5 w-5 mr-2 text-blue-600" />
                  Banking Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <div className="text-sm text-gray-500">Bank Name</div>
                    <div className="font-medium text-gray-900">{selectedAgent.bankName || '—'}</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm text-gray-500">IFSC Code</div>
                    <div className="font-medium text-gray-900 font-mono">{selectedAgent.ifscCode || '—'}</div>
                  </div>
                  <div className="space-y-1 md:col-span-2">
                    <div className="text-sm text-gray-500">Account Number</div>
                    <div className="font-medium text-gray-900 font-mono">{selectedAgent.bankAccount || '—'}</div>
                  </div>
                </div>
              </div>

              {/* Digital Signature */}
              <div className="bg-purple-50 rounded-xl p-4">
                <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  ✍️ Digital Signature
                </h4>
                <div className="flex justify-center">
                  {selectedAgent.signature ? (
                    <div className="bg-white rounded-lg border-2 border-purple-200 p-4 shadow-sm">
                      <img 
                        src={selectedAgent.signature} 
                        alt="Digital Signature" 
                        className="max-w-xs max-h-24 object-contain mx-auto" 
                      />
                    </div>
                  ) : (
                    <div className="bg-white rounded-lg border-2 border-dashed border-purple-300 p-8 text-center">
                      <div className="text-purple-400 text-4xl mb-2">✍️</div>
                      <div className="text-gray-500">No signature available</div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-gray-50 rounded-b-2xl flex justify-between items-center">
              <div className="text-sm text-gray-500">
                Agent since: {selectedAgent.createdAt ? new Date(selectedAgent.createdAt).toLocaleDateString('en-IN') : 'Unknown'}
              </div>
              <button 
                onClick={() => { setShowViewModal(false); setSelectedAgent(null); }} 
                className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Commission Calculator Modal */}
      {showCommissionCalculator && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="relative bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-6 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="bg-white bg-opacity-20 p-2 rounded-lg">
                    <Calculator className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">Commission Calculator</h2>
                    <p className="text-blue-100 text-sm">Calculate commission for plot sales automatically</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowCommissionCalculator(false)}
                  className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            {/* Calculator Content */}
            <div className="p-6 space-y-6">
              {/* Example Commission Calculation */}
              <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Calculator className="h-5 w-5 mr-2 text-blue-600" />
                  Commission Calculation Example
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                    <div className="text-sm text-gray-500 mb-1">Plot Sale Price</div>
                    <div className="text-2xl font-bold text-gray-900">₹1,00,000</div>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                    <div className="text-sm text-gray-500 mb-1">Commission Rate</div>
                    <div className="text-2xl font-bold text-blue-600">2%</div>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                    <div className="text-sm text-gray-500 mb-1">Commission Amount</div>
                    <div className="text-2xl font-bold text-green-600">₹2,000</div>
                  </div>
                </div>
                <div className="mt-4 p-4 bg-white rounded-lg border border-blue-200">
                  <div className="text-sm text-gray-600">
                    <strong>Formula:</strong> Commission = (Sale Price × Commission Rate) / 100
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    <strong>Calculation:</strong> ₹1,00,000 × 2% = ₹2,000
                  </div>
                </div>
              </div>

              {/* Agent-wise Commission Breakdown */}
              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2 text-green-600" />
                  Agent-wise Commission Breakdown
                </h3>
                <div className="space-y-4">
                  {agents.map(agent => {
                    const commissionData = getAgentCommissionData(agent.id || agent._id);
                    if (commissionData.salesCount === 0) return null;
                    
                    return (
                      <div key={agent.id} className="bg-white rounded-lg p-4 border border-gray-200">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center">
                            {agent.photo ? (
                              <img src={agent.photo} alt={agent.name} className="w-10 h-10 rounded-full object-cover mr-3" />
                            ) : (
                              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                                <User className="h-6 w-6 text-blue-600" />
                              </div>
                            )}
                            <div>
                              <div className="font-semibold text-gray-900">{agent.name}</div>
                              <div className="text-sm text-gray-500">Commission Rate: {agent.commissionRate}%</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-green-600">₹{commissionData.totalCommission.toLocaleString()}</div>
                            <div className="text-sm text-gray-500">{commissionData.salesCount} sales</div>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div className="text-center p-2 bg-gray-50 rounded">
                            <div className="text-gray-500">Total Sales</div>
                            <div className="font-medium">₹{commissionData.totalSales.toLocaleString()}</div>
                          </div>
                          <div className="text-center p-2 bg-green-50 rounded">
                            <div className="text-gray-500">Paid</div>
                            <div className="font-medium text-green-600">₹{commissionData.paidCommission.toLocaleString()}</div>
                          </div>
                          <div className="text-center p-2 bg-orange-50 rounded">
                            <div className="text-gray-500">Pending</div>
                            <div className="font-medium text-orange-600">₹{commissionData.pendingCommission.toLocaleString()}</div>
                          </div>
                        </div>
                        
                        {commissionData.agentSales.length > 0 && (
                          <div className="mt-3">
                            <div className="text-sm font-medium text-gray-700 mb-2">Recent Sales:</div>
                            <div className="space-y-1">
                              {commissionData.agentSales.slice(0, 3).map((sale, index) => (
                                <div key={index} className="text-sm text-gray-600 flex justify-between">
                                  <span>Plot {sale.plotNumber}</span>
                                  <span>₹{((sale.salePrice || sale.purchasePrice) * agent.commissionRate / 100).toLocaleString()}</span>
                                </div>
                              ))}
                              {commissionData.agentSales.length > 3 && (
                                <div className="text-sm text-gray-500">
                                  +{commissionData.agentSales.length - 3} more sales
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Commission Summary */}
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <IndianRupee className="h-5 w-5 mr-2 text-purple-600" />
                  Overall Commission Summary
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-white rounded-lg">
                    <div className="text-sm text-gray-500 mb-1">Total Sales Volume</div>
                    <div className="text-xl font-bold text-gray-900">
                      ₹{Object.values(commissionCalculations).reduce((sum, calc) => sum + calc.totalSales, 0).toLocaleString()}
                    </div>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg">
                    <div className="text-sm text-gray-500 mb-1">Total Commission</div>
                    <div className="text-xl font-bold text-purple-600">
                      ₹{Object.values(commissionCalculations).reduce((sum, calc) => sum + calc.totalCommission, 0).toLocaleString()}
                    </div>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg">
                    <div className="text-sm text-gray-500 mb-1">Paid Out</div>
                    <div className="text-xl font-bold text-green-600">
                      ₹{Object.values(commissionCalculations).reduce((sum, calc) => sum + calc.paidCommission, 0).toLocaleString()}
                    </div>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg">
                    <div className="text-sm text-gray-500 mb-1">Outstanding</div>
                    <div className="text-xl font-bold text-orange-600">
                      ₹{Object.values(commissionCalculations).reduce((sum, calc) => sum + calc.pendingCommission, 0).toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-gray-50 rounded-b-2xl flex justify-between items-center">
              <div className="text-sm text-gray-500">
                Commission calculations update automatically when plots are sold
              </div>
              <button 
                onClick={() => setShowCommissionCalculator(false)} 
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Close Calculator
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentCommission;