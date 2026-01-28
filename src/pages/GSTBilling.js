import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { FileText, Calculator, Download, Plus, X, Edit, Trash2, Eye, IndianRupee, Receipt, TrendingUp, MessageCircle, Mail, ToggleRight } from 'lucide-react';
import { generatePDFfromHTML } from '../services/receiptPdfGenerator';

const GSTBilling = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('all');
  const [gstAutoCalc, setGstAutoCalc] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedBill, setSelectedBill] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  
  const [formData, setFormData] = useState({
    billNumber: '',
    customerName: '',
    itemDescription: '',
    baseAmount: '',
    includeGST: true,
    gstPercentage: 18,
    gstAmount: 0,
    totalAmount: 0,
    paymentMode: 'Cash',
    date: new Date().toISOString().split('T')[0],
    status: 'Pending'
  });

  // Fetch bills from backend
  useEffect(() => {
    fetchBills();
  }, []);

  const fetchBills = async () => {
    try {
      setLoading(true);
      // Generate sample bills for now
      const sampleBills = [
        {
          id: 1,
          billNumber: 'INV-001',
          customerName: 'Rahul Patil',
          itemDescription: 'Property Registration Fee',
          baseAmount: 250000,
          includeGST: true,
          gstPercentage: 18,
          gstAmount: 45000,
          totalAmount: 295000,
          paymentMode: 'GPay',
          date: '2024-11-20',
          status: 'Paid'
        },
        {
          id: 2,
          billNumber: 'INV-002',
          customerName: 'Suresh Kumar',
          itemDescription: 'Plot Documentation',
          baseAmount: 50000,
          includeGST: false,
          gstPercentage: 0,
          gstAmount: 0,
          totalAmount: 50000,
          paymentMode: 'Cash',
          date: '2024-11-18',
          status: 'Pending'
        },
        {
          id: 3,
          billNumber: 'INV-003',
          customerName: 'Priya Singh',
          itemDescription: 'Legal Services',
          baseAmount: 100000,
          includeGST: true,
          gstPercentage: 18,
          gstAmount: 18000,
          totalAmount: 118000,
          paymentMode: 'Bank Transfer',
          date: '2024-11-15',
          status: 'Paid'
        }
      ];
      setBills(sampleBills);
    } catch (error) {
      console.error('Error fetching bills:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => {
      const updated = { ...prev, [name]: type === 'checkbox' ? checked : value };
      
      // Auto-calculate GST and total only if enabled
      if (gstAutoCalc && (name === 'baseAmount' || name === 'includeGST' || name === 'gstPercentage')) {
        const base = parseFloat(updated.baseAmount) || 0;
        const gstRate = parseFloat(updated.gstPercentage) || 18;
        
        if (updated.includeGST) {
          updated.gstAmount = (base * gstRate) / 100;
          updated.totalAmount = base + updated.gstAmount;
        } else {
          updated.gstAmount = 0;
          updated.totalAmount = base;
        }
      }
      
      return updated;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const normalized = {
      ...formData,
      baseAmount: parseFloat(formData.baseAmount),
      gstAmount: parseFloat(formData.gstAmount.toFixed(2)),
      totalAmount: parseFloat(formData.totalAmount.toFixed(2))
    };

    if (isEditing && editId !== null) {
      setBills(prev => prev.map(b => (b.id === editId ? { ...normalized, id: editId } : b)));
      alert('✅ Bill updated successfully!');
    } else {
      const newBill = { id: bills.length ? Math.max(...bills.map(b => b.id)) + 1 : 1, ...normalized };
      setBills([newBill, ...bills]);
      alert('✅ Bill created successfully!');
    }
    
    // Reset form
    setFormData({
      billNumber: '',
      customerName: '',
      itemDescription: '',
      baseAmount: '',
      includeGST: true,
      gstPercentage: 18,
      gstAmount: 0,
      totalAmount: 0,
      paymentMode: 'Cash',
      date: new Date().toISOString().split('T')[0],
      status: 'Pending'
    });
    
    setIsEditing(false);
    setEditId(null);
    setShowAddForm(false);
  };

  const deleteBill = (id) => {
    if (window.confirm('Are you sure you want to delete this bill?')) {
      setBills(bills.filter(bill => bill.id !== id));
      alert('✅ Bill deleted successfully!');
    }
  };

  const downloadBill = async (bill) => {
    const billHTML = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Invoice - ${bill.billNumber}</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            max-width: 800px;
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
        .invoice-details {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-bottom: 30px;
        }
        .detail-box {
            background: #F9FAFB;
            padding: 15px;
            border-radius: 8px;
            border-left: 4px solid #4F46E5;
        }
        .detail-label {
            font-size: 12px;
            color: #6B7280;
            font-weight: 600;
            text-transform: uppercase;
            margin-bottom: 5px;
        }
        .detail-value {
            font-size: 16px;
            color: #1F2937;
            font-weight: 500;
        }
        .items-table {
            width: 100%;
            border-collapse: collapse;
            margin: 30px 0;
        }
        .items-table th {
            background: #4F46E5;
            color: white;
            padding: 12px;
            text-align: left;
            font-weight: 600;
        }
        .items-table td {
            padding: 12px;
            border-bottom: 1px solid #E5E7EB;
        }
        .total-section {
            background: linear-gradient(135deg, #059669 0%, #047857 100%);
            color: white;
            padding: 20px;
            border-radius: 10px;
            margin-top: 30px;
        }
        .total-row {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            font-size: 16px;
        }
        .total-row.grand {
            border-top: 2px solid rgba(255,255,255,0.3);
            margin-top: 10px;
            padding-top: 15px;
            font-size: 24px;
            font-weight: bold;
        }
        .footer {
            margin-top: 40px;
            text-align: center;
            color: #6B7280;
            font-size: 12px;
            border-top: 2px solid #E5E7EB;
            padding-top: 20px;
        }
        .gst-badge {
            display: inline-block;
            background: #DBEAFE;
            color: #1E40AF;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
        }
        @media print {
            body { margin: 0; padding: 20px; }
            .no-print { display: none; }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>🧾 TAX INVOICE</h1>
        <p style="color: #6B7280; margin: 5px 0;">SOMANING KOLI - Samarth Developers Pro Pvt. Ltd.</p>
        <p style="color: #6B7280; margin: 5px 0; font-size: 12px;">GSTIN: 27AABCS1429B1Z5 | Phone: 8421203314</p>
    </div>

    <div class="invoice-details">
        <div class="detail-box">
            <div class="detail-label">Invoice Number</div>
            <div class="detail-value">${bill.billNumber}</div>
        </div>
        <div class="detail-box">
            <div class="detail-label">Date</div>
            <div class="detail-value">${new Date(bill.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</div>
        </div>
        <div class="detail-box">
            <div class="detail-label">Customer Name</div>
            <div class="detail-value">${bill.customerName}</div>
        </div>
        <div class="detail-box">
            <div class="detail-label">Payment Mode</div>
            <div class="detail-value">${bill.paymentMode}</div>
        </div>
    </div>

    ${bill.includeGST ? `<div style="text-align: center; margin: 20px 0;"><span class="gst-badge">📊 GST ${bill.gstPercentage}% Applied</span></div>` : `<div style="text-align: center; margin: 20px 0;"><span class="gst-badge" style="background: #FEE2E2; color: #991B1B;">ℹ️ Non-GST Bill</span></div>`}

    <table class="items-table">
        <thead>
            <tr>
                <th>Description</th>
                <th style="text-align: right;">Amount</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>${bill.itemDescription}</td>
                <td style="text-align: right; font-weight: 600;">₹${bill.baseAmount.toLocaleString('en-IN', {maximumFractionDigits: 2})}</td>
            </tr>
        </tbody>
    </table>

    <div class="total-section">
        <div class="total-row">
            <span>Base Amount:</span>
            <span>₹${bill.baseAmount.toLocaleString('en-IN', {maximumFractionDigits: 2})}</span>
        </div>
        ${bill.includeGST ? `
        <div class="total-row">
            <span>GST (${bill.gstPercentage}%):</span>
            <span>₹${bill.gstAmount.toLocaleString('en-IN', {maximumFractionDigits: 2})}</span>
        </div>` : ''}
        <div class="total-row grand">
            <span>TOTAL AMOUNT:</span>
            <span>₹${bill.totalAmount.toLocaleString('en-IN', {maximumFractionDigits: 2})}</span>
        </div>
    </div>

    <div class="footer">
        <p><strong>SOMANING KOLI - Samarth Developers Pro Pvt. Ltd.</strong></p>
        <p>This is a computer-generated invoice and does not require a signature</p>
        <p>Generated on: ${new Date().toLocaleString('en-IN')}</p>
    </div>

    <div class="no-print" style="text-align: center; margin-top: 30px;">
        <button onclick="window.print()" style="background: #4F46E5; color: white; padding: 12px 30px; border: none; border-radius: 8px; font-size: 16px; cursor: pointer; font-weight: 600;">
            🖨️ Print Invoice
        </button>
    </div>
</body>
</html>
    `;
    
    // Generate PDF instead of HTML download
    await generatePDFfromHTML(billHTML, `Invoice_${bill.billNumber}_${Date.now()}.pdf`);
  };

  // Actions
  const viewBill = (bill) => {
    setSelectedBill(bill);
    setShowViewModal(true);
  };

  // WhatsApp Share Function for Bills
  const shareViaWhatsApp = (bill) => {
    const message = `🧾 *INVOICE DETAILS*\n\n` +
      `📋 *Bill No:* ${bill.billNumber}\n` +
      `👤 *Customer:* ${bill.customerName}\n` +
      `📅 *Date:* ${new Date(bill.date).toLocaleDateString('en-IN')}\n` +
      `📝 *Description:* ${bill.itemDescription}\n` +
      `💰 *Base Amount:* ₹${bill.baseAmount.toLocaleString('en-IN')}\n` +
      `🏷️ *GST (${bill.gstPercentage}%):* ₹${bill.gstAmount.toLocaleString('en-IN')}\n` +
      `💸 *Total Amount:* ₹${bill.totalAmount.toLocaleString('en-IN')}\n` +
      `💳 *Payment Mode:* ${bill.paymentMode}\n` +
      `📊 *Status:* ${bill.status}\n\n` +
      `💼 *From: Somaning Properties*\n` +
      `📍 Jat, Maharashtra\n` +
      `📞 Contact: +91-XXXXXXXXXX`;
    
    const whatsappURL = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappURL, '_blank');
  };

  // Email Share Function for Bills
  const shareViaEmail = (bill) => {
    const subject = `Invoice ${bill.billNumber} - Somaning Properties`;
    const body = `Dear ${bill.customerName},

Please find your invoice details below:

Invoice Number: ${bill.billNumber}
Date: ${new Date(bill.date).toLocaleDateString('en-IN')}
Description: ${bill.itemDescription}

Amount Details:
- Base Amount: ₹${bill.baseAmount.toLocaleString('en-IN')}
- GST (${bill.gstPercentage}%): ₹${bill.gstAmount.toLocaleString('en-IN')}
- Total Amount: ₹${bill.totalAmount.toLocaleString('en-IN')}

Payment Mode: ${bill.paymentMode}
Status: ${bill.status}

Thank you for your business!

Best regards,
Somaning Properties
Jat, Maharashtra
Phone: +91-XXXXXXXXXX`;

    const mailtoURL = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailtoURL);
  };

  const editBill = (bill) => {
    setIsEditing(true);
    setEditId(bill.id);
    setFormData({
      billNumber: bill.billNumber,
      customerName: bill.customerName,
      itemDescription: bill.itemDescription,
      baseAmount: bill.baseAmount,
      includeGST: bill.includeGST,
      gstPercentage: bill.gstPercentage,
      gstAmount: bill.gstAmount,
      totalAmount: bill.totalAmount,
      paymentMode: bill.paymentMode,
      date: bill.date,
      status: bill.status
    });
    setShowAddForm(true);
  };
  // Calculate totals
  const totalGST = bills.reduce((sum, bill) => sum + bill.gstAmount, 0);
  const grandTotal = bills.reduce((sum, bill) => sum + bill.totalAmount, 0);

  return (
    <div className="space-y-6">
      {/* Header with Summary Cards */}
      <div>
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t('gstBilling')}</h1>
            <p className="text-gray-600">Manage GST calculations and invoicing</p>
          </div>
          <button 
            onClick={() => { setIsEditing(false); setEditId(null); setShowAddForm(true); }}
            className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <Plus className="h-5 w-5 mr-2" />
            {t('generateBill')}
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between mb-2">
              <Receipt className="h-8 w-8 opacity-80" />
              <span className="text-sm opacity-90">Total Bills</span>
            </div>
            <div className="text-3xl font-bold">{bills.length}</div>
            <div className="text-sm opacity-90 mt-1">All invoices</div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between mb-2">
              <IndianRupee className="h-8 w-8 opacity-80" />
              <span className="text-sm opacity-90">Total Revenue</span>
            </div>
            <div className="text-3xl font-bold">₹{grandTotal.toLocaleString('en-IN', {maximumFractionDigits: 0})}</div>
            <div className="text-sm opacity-90 mt-1">Including GST</div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="h-8 w-8 opacity-80" />
              <span className="text-sm opacity-90">Total GST</span>
            </div>
            <div className="text-3xl font-bold">₹{totalGST.toLocaleString('en-IN', {maximumFractionDigits: 0})}</div>
            <div className="text-sm opacity-90 mt-1">Collected</div>
          </div>
        </div>
      </div>

      {/* GST Auto Calculation Toggle */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4 border border-purple-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-900">⚙️ GST Auto Calculation</h3>
            <p className="text-sm text-gray-600">Automatically calculate GST when base amount changes</p>
          </div>
          <button
            onClick={() => setGstAutoCalc(!gstAutoCalc)}
            className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-2 transition ${
              gstAutoCalc 
                ? 'bg-green-500 text-white' 
                : 'bg-gray-300 text-gray-700'
            }`}
          >
            <ToggleRight className="h-5 w-5" />
            {gstAutoCalc ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-4 border-b">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-3 font-semibold border-b-2 transition ${
            activeTab === 'all'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          📋 All Bills ({bills.length})
        </button>
        <button
          onClick={() => setActiveTab('gst')}
          className={`px-4 py-3 font-semibold border-b-2 transition ${
            activeTab === 'gst'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          ✅ GST Bills ({bills.filter(b => b.includeGST).length})
        </button>
        <button
          onClick={() => setActiveTab('nonGst')}
          className={`px-4 py-3 font-semibold border-b-2 transition ${
            activeTab === 'nonGst'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          ❌ Non-GST Bills ({bills.filter(b => !b.includeGST).length})
        </button>
        <button
          onClick={() => setActiveTab('summary')}
          className={`px-4 py-3 font-semibold border-b-2 transition ${
            activeTab === 'summary'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          📊 Monthly Summary
        </button>
      </div>

      {/* Export Buttons */}
      <div className="flex gap-2">
        <button
          onClick={() => {
            let csv = 'Bill No.,Customer,Description,Base Amount,GST,Total,Payment Mode,Date,Status\n';
            bills.forEach(bill => {
              csv += `${bill.billNumber},"${bill.customerName}","${bill.itemDescription}",${bill.baseAmount},${bill.gstAmount},${bill.totalAmount},${bill.paymentMode},${bill.date},${bill.status}\n`;
            });
            const element = document.createElement('a');
            element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv));
            element.setAttribute('download', `GST_Bills_${new Date().toISOString().split('T')[0]}.csv`);
            element.click();
          }}
          className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 flex items-center gap-2"
        >
          <Download className="h-5 w-5" />
          Export to Excel (CSV)
        </button>
        <button
          onClick={() => {
            alert('PDF export feature coming soon! Use browser print to PDF for now.');
            window.print();
          }}
          className="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 flex items-center gap-2"
        >
          <FileText className="h-5 w-5" />
          Export to PDF
        </button>
      </div>

      {/* Monthly Summary Section */}
      {activeTab === 'summary' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b bg-gradient-to-r from-blue-600 to-blue-700">
            <h2 className="text-white font-bold text-lg">📊 Monthly GST Summary</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Month</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700">Total Income</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700">GST Collected</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700">Net Income</th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700">Bills</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {(() => {
                  const monthlySummary = {};
                  bills.forEach(bill => {
                    const month = new Date(bill.date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short' });
                    if (!monthlySummary[month]) {
                      monthlySummary[month] = { income: 0, gst: 0, bills: 0 };
                    }
                    monthlySummary[month].income += bill.totalAmount;
                    monthlySummary[month].gst += bill.gstAmount || 0;
                    monthlySummary[month].bills += 1;
                  });
                  
                  return Object.entries(monthlySummary).map(([month, data]) => (
                    <tr key={month} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-3 text-sm font-semibold text-gray-900">{month}</td>
                      <td className="px-6 py-3 text-sm text-right font-bold text-blue-600">₹{data.income.toLocaleString('en-IN')}</td>
                      <td className="px-6 py-3 text-sm text-right font-bold text-green-600">₹{data.gst.toLocaleString('en-IN')}</td>
                      <td className="px-6 py-3 text-sm text-right font-bold text-purple-600">₹{(data.income - data.gst).toLocaleString('en-IN')}</td>
                      <td className="px-6 py-3 text-center text-sm font-semibold">{data.bills}</td>
                    </tr>
                  ));
                })()}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Bills Table */}
      {activeTab !== 'summary' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b bg-gray-50">
            <h3 className="text-lg font-semibold text-gray-900">
              {activeTab === 'all' && '📋 All Bills'} 
              {activeTab === 'gst' && '✅ GST Bills'}
              {activeTab === 'nonGst' && '❌ Non-GST Bills'}
            </h3>
          </div>
          
          {loading ? (
            <div className="p-8 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              <p className="mt-2 text-gray-600">Loading bills...</p>
            </div>
          ) : (() => {
            const filteredBills = activeTab === 'gst' ? bills.filter(b => b.includeGST) : activeTab === 'nonGst' ? bills.filter(b => !b.includeGST) : bills;
            return filteredBills.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No bills in this category</p>
                <button 
                  onClick={() => setShowAddForm(true)}
                  className="mt-3 text-primary-600 hover:text-primary-700 font-medium"
                >
                  Create your first bill
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Bill No.</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Customer</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Description</th>
                      <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700">Base Amount</th>
                      <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700">GST</th>
                      <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700">Total</th>
                      <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700">Status</th>
                      <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filteredBills.map((bill) => (
                      <tr key={bill.id} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-3 text-sm font-medium text-gray-900">
                          <div>{bill.billNumber}</div>
                          <div className="text-xs text-gray-500">{new Date(bill.date).toLocaleDateString('en-IN')}</div>
                        </td>
                        <td className="px-6 py-3 text-sm text-gray-700">{bill.customerName}</td>
                        <td className="px-6 py-3 text-sm text-gray-600">{bill.itemDescription}</td>
                        <td className="px-6 py-3 text-sm text-right font-semibold">₹{bill.baseAmount.toLocaleString('en-IN')}</td>
                        <td className="px-6 py-3 text-sm text-right">
                          {bill.includeGST ? (
                            <div>
                              <div className="font-bold text-blue-600">₹{bill.gstAmount.toLocaleString('en-IN', {maximumFractionDigits: 2})}</div>
                              <div className="text-xs text-gray-500">({bill.gstPercentage}%)</div>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-400">No GST</span>
                          )}
                        </td>
                        <td className="px-6 py-3 text-sm text-right font-bold text-green-700">₹{bill.totalAmount.toLocaleString('en-IN', {maximumFractionDigits: 2})}</td>
                        <td className="px-6 py-3 text-center">
                          <span className={`text-xs px-2 py-1 rounded-full font-semibold ${
                            bill.status === 'Paid' ? 'bg-green-100 text-green-800' :
                            bill.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {bill.status}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-center">
                          <div className="flex justify-center gap-2">
                            <button 
                              onClick={() => viewBill(bill)}
                              className="p-1.5 bg-blue-50 text-blue-600 rounded hover:bg-blue-100"
                              title="View"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => editBill(bill)}
                              className="p-1.5 bg-green-50 text-green-600 rounded hover:bg-green-100"
                              title="Edit"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => downloadBill(bill)}
                              className="p-1.5 bg-blue-50 text-blue-600 rounded hover:bg-blue-100"
                              title="Download"
                            >
                              <Download className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => shareViaWhatsApp(bill)}
                              className="p-1.5 bg-green-50 text-green-600 rounded hover:bg-green-100"
                              title="WhatsApp"
                            >
                              <MessageCircle className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => shareViaEmail(bill)}
                              className="p-1.5 bg-purple-50 text-purple-600 rounded hover:bg-purple-100"
                              title="Email"
                            >
                              <Mail className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => deleteBill(bill.id)}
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
            );
          })()}
        </div>
      )}

      {/* Add Bill Form Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[95vh] overflow-hidden">
            {/* Header */}
            <div className="relative bg-gradient-to-r from-purple-600 to-purple-700 px-6 py-6 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="bg-white bg-opacity-20 p-2 rounded-lg">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">{isEditing ? 'Edit Bill' : t('generateBill')}</h2>
                    <p className="text-purple-100 text-sm">Create professional GST invoices with automated calculations</p>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    setShowAddForm(false);
                    setIsEditing(false);
                    setEditId(null);
                    setFormData({
                      billNumber: '',
                      customerName: '',
                      itemDescription: '',
                      baseAmount: '',
                      includeGST: true,
                      gstPercentage: 18,
                      gstAmount: 0,
                      totalAmount: 0,
                      paymentMode: 'Cash',
                      date: new Date().toISOString().split('T')[0],
                      status: 'Pending'
                    });
                  }}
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
                    <Receipt className="h-5 w-5 text-purple-600 mr-2" />
                    Basic Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t('billNumber')} *
                      </label>
                      <input
                        type="text"
                        name="billNumber"
                        value={formData.billNumber}
                        onChange={handleInputChange}
                        placeholder="e.g., INV-2024-001"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t('customer')} *
                      </label>
                      <input
                        type="text"
                        name="customerName"
                        value={formData.customerName}
                        onChange={handleInputChange}
                        placeholder="Enter customer name"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t('billDate')} *
                      </label>
                      <input
                        type="date"
                        name="date"
                        value={formData.date}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Status
                      </label>
                      <select
                        name="status"
                        value={formData.status}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Paid">Paid</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t('description')} *
                      </label>
                      <textarea
                        name="itemDescription"
                        value={formData.itemDescription}
                        onChange={handleInputChange}
                        placeholder="Describe the service or item being billed"
                        rows="3"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Amount & GST Calculation Section */}
                <div className="bg-blue-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Calculator className="h-5 w-5 text-blue-600 mr-2" />
                    Amount & GST Calculation
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t('taxableAmount')} (₹) *
                      </label>
                      <input
                        type="number"
                        name="baseAmount"
                        value={formData.baseAmount}
                        onChange={handleInputChange}
                        placeholder="Enter base amount"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Payment Mode
                      </label>
                      <select
                        name="paymentMode"
                        value={formData.paymentMode}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      >
                        <option value="Cash">Cash</option>
                        <option value="GPay">GPay</option>
                        <option value="PhonePe">PhonePe</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="Cheque">Cheque</option>
                        <option value="Card">Card</option>
                      </select>
                    </div>
                  </div>

                  {/* GST Configuration */}
                  <div className="mt-6 bg-gradient-to-r from-indigo-50 to-blue-50 p-6 rounded-xl border border-indigo-200">
                    <div className="flex items-center justify-between mb-4">
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          name="includeGST"
                          checked={formData.includeGST}
                          onChange={handleInputChange}
                          className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded mr-3"
                        />
                        <span className="text-sm font-medium text-gray-900">
                          📊 Include GST in Bill
                        </span>
                      </label>
                      
                      {formData.includeGST && (
                        <div className="flex items-center space-x-2">
                          <label className="text-sm font-medium text-gray-700">GST Rate:</label>
                          <select
                            name="gstPercentage"
                            value={formData.gstPercentage}
                            onChange={handleInputChange}
                            className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
                          >
                            <option value="5">5%</option>
                            <option value="12">12%</option>
                            <option value="18">18%</option>
                            <option value="28">28%</option>
                          </select>
                        </div>
                      )}
                    </div>
                    
                    {formData.includeGST && formData.baseAmount && (
                      <div className="bg-white p-4 rounded-lg border border-indigo-100 shadow-sm">
                        <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                          <IndianRupee className="h-4 w-4 mr-1" />
                          Bill Calculation
                        </h4>
                        <div className="space-y-3">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Base Amount:</span>
                            <span className="font-semibold">₹{parseFloat(formData.baseAmount).toLocaleString('en-IN', {maximumFractionDigits: 2})}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="font-medium text-gray-700">GST ({formData.gstPercentage}%):</span>
                            <span className="font-semibold text-blue-600">₹{formData.gstAmount.toLocaleString('en-IN', {maximumFractionDigits: 2})}</span>
                          </div>
                          <div className="flex justify-between text-base pt-3 border-t border-gray-200">
                            <span className="font-bold text-gray-900">Total Amount:</span>
                            <span className="font-bold text-green-700 text-lg">₹{formData.totalAmount.toLocaleString('en-IN', {maximumFractionDigits: 2})}</span>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {!formData.includeGST && (
                      <div className="bg-gray-100 p-4 rounded-lg">
                        <p className="text-sm text-gray-600 italic flex items-center">
                          <TrendingUp className="h-4 w-4 mr-2" />
                          GST not included. Total amount will be same as base amount.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false);
                      setIsEditing(false);
                      setEditId(null);
                      setFormData({
                        billNumber: '',
                        customerName: '',
                        itemDescription: '',
                        baseAmount: '',
                        includeGST: true,
                        gstPercentage: 18,
                        gstAmount: 0,
                        totalAmount: 0,
                        paymentMode: 'Cash',
                        date: new Date().toISOString().split('T')[0],
                        status: 'Pending'
                      });
                    }}
                    className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
                  >
                    {t('cancel')}
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium shadow-sm"
                  >
                    {isEditing ? 'Update Bill' : t('generateBill')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}




      {/* View Bill Modal */}
      {showViewModal && selectedBill && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-xl w-full">
            <div className="px-6 py-4 border-b flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">Invoice Details - {selectedBill.billNumber}</h3>
              <button onClick={() => { setShowViewModal(false); setSelectedBill(null); }} className="text-gray-500 hover:text-gray-700">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-gray-500">Customer</div>
                  <div className="font-medium text-gray-900">{selectedBill.customerName}</div>
                </div>
                <div>
                  <div className="text-gray-500">Date</div>
                  <div className="font-medium text-gray-900">{new Date(selectedBill.date).toLocaleDateString('en-IN')}</div>
                </div>
                <div>
                  <div className="text-gray-500">Payment Mode</div>
                  <div className="font-medium text-gray-900">{selectedBill.paymentMode}</div>
                </div>
                <div>
                  <div className="text-gray-500">Status</div>
                  <div className="font-medium text-gray-900">{selectedBill.status}</div>
                </div>
              </div>
              <div>
                <div className="text-gray-500 mb-1">Description</div>
                <div className="text-gray-900">{selectedBill.itemDescription}</div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-gray-500">Base Amount</div>
                  <div className="font-semibold text-gray-900">₹{selectedBill.baseAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</div>
                </div>
                <div>
                  <div className="text-gray-500">Total Amount</div>
                  <div className="font-semibold text-green-700">₹{selectedBill.totalAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</div>
                </div>
              </div>
              {selectedBill.includeGST && (
                <div className="bg-blue-50 border border-blue-100 p-3 rounded text-xs">
                  <div className="flex justify-between">
                    <span>GST ({selectedBill.gstPercentage}%):</span>
                    <span className="font-medium">₹{selectedBill.gstAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
                  </div>
                </div>
              )}
              <div className="flex justify-end pt-2">
                <button onClick={() => { setShowViewModal(false); setSelectedBill(null); }} className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600">Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GSTBilling;