import React, { useState, useEffect } from 'react';
import { Download, Building, MapPin, TrendingUp, Plus, X, Eye, FileText, DollarSign, Camera } from 'lucide-react';
import { generatePDFfromHTML } from '../services/receiptPdfGenerator';
import { useLanguage } from '../context/LanguageContext';

const PlotManagement = () => {
  const [plots, setPlots] = useState([]);
  // const [payments, setPayments] = useState([]);
  // const [loading, setLoading] = useState(false);
  // const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [activeTab, setActiveTab] = useState('plots');
  const [gstEnabled, setGstEnabled] = useState(true);
  const [selectedPlot, setSelectedPlot] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [reportType, setReportType] = useState('all');
  const [reportDate, setReportDate] = useState(new Date().toISOString().split('T')[0]);
  const [reportMonth, setReportMonth] = useState('');
  const [reportPlotId, setReportPlotId] = useState('');

  const [formData, setFormData] = useState({
    plotNumber: '',
    village: 'select',
    area: '',
    buyerName: '',
    sellerName: '',
    buyerPhoto: '',
    buyerSignature: '',
    sellerPhoto: '',
    sellerSignature: '',
    purchasePrice: '',
    salePrice: '',
    paymentMode: 'cash',
    gstPercentage: 18,
    photo: '',
    signature: '',
    location: '',
    plotDescription: '',
    transactionDate: new Date().toISOString().split('T')[0],
  });

  const { t } = useLanguage();

  const villageOptions = [
    { value: '', label: t('selectVillage') },
    { value: 'town', label: t('town') },
    { value: 'village', label: t('village') },
  ];

  useEffect(() => {
    fetchPlots();
  }, []);

  const fetchPlots = async () => {
    try {
      const res = await fetch('https://property-backend-new.onrender.com/api/plots', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (!res.ok) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      setPlots(data.plots || []);
    } catch (err) {
      console.error(err);
    }
  };

  // Input change handler for form fields
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    // Parse numeric inputs where appropriate
    const numericKeys = ['area', 'purchasePrice', 'salePrice', 'gstPercentage'];
    const val = numericKeys.includes(name) && value !== '' ? Number(value) : value;
    setFormData(prev => ({ ...prev, [name]: val }));
  };

  // File change handler - supports (e) or (e, key)
  const handleFileChange = (e, key) => {
    const inputName = key || e.target.name;
    const files = e.target.files || (e.target && e.target[0] ? e.target : null);
    const file = files && files[0] ? files[0] : (e.target.files ? e.target.files[0] : null);
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({ ...prev, [inputName]: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const calculateProfit = () => {
    const purchase = parseFloat(formData.purchasePrice) || 0;
    const sale = parseFloat(formData.salePrice) || 0;
    return sale - purchase;
  };

  const calculateGST = () => {
    if (!gstEnabled) return 0;
    const sale = parseFloat(formData.salePrice) || 0;
    const rate = parseFloat(formData.gstPercentage) || 0;
    return Math.round((sale * rate) / 100);
  };

  const resetForm = () => {
    setFormData({
      plotNumber: '',
      village: 'select',
      area: '',
      buyerName: '',
      sellerName: '',
      buyerPhoto: '',
      buyerSignature: '',
      sellerPhoto: '',
      sellerSignature: '',
      purchasePrice: '',
      salePrice: '',
      paymentMode: 'cash',
      gstPercentage: 18,
      photo: '',
      signature: '',
      location: '',
      plotDescription: '',
      transactionDate: new Date().toISOString().split('T')[0],
    });
  };

  const savePlot = () => {
    try {
      const plot = {
        _id: Date.now().toString(),
        ...formData,
        purchasePrice: Number(formData.purchasePrice) || 0,
        salePrice: Number(formData.salePrice) || 0,
        area: Number(formData.area) || 0,
        gstAmount: calculateGST(),
        profit: (Number(formData.salePrice) || 0) - (Number(formData.purchasePrice) || 0),
      };
      setPlots(prev => [plot, ...prev]);
      resetForm();
      setShowAddForm(false);
    } catch (err) {
      console.error('Save plot error', err);
      alert('Failed to save plot');
    }
  };
 
  const generateDetailedReceipt = (plot) => {
    const gstAmount = plot.gstAmount || 0;
    const finalAmount = (parseFloat(plot.salePrice || 0) + gstAmount) || 0;
    const receiptHTML = `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Plot Sale Receipt - ${plot.plotNumber}</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 20px; color: #333; }
    .header { text-align: center; margin-bottom: 20px; border-bottom: 3px solid #1e40af; padding-bottom: 10px; }
    .section { margin: 12px 0; padding: 12px; background: #f8fafc; border-left: 4px solid #1e40af; }
    .section-title { font-weight: bold; color: #1e40af; margin-bottom: 8px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th, td { padding: 8px; border: 1px solid #e6e6e6; text-align: left; }
  </style>
</head>
<body>
  <div class="header">
    <h1>PLOT SALE RECEIPT</h1>
    <p>Samarth Developers Pro Pvt. Ltd.</p>
  </div>

  <div class="section">
    <div class="section-title">Transaction Details</div>
    <div>Transaction Date: ${plot.transactionDate ? new Date(plot.transactionDate).toLocaleDateString('en-IN') : 'N/A'}</div>
    <div>Payment Mode: ${(plot.paymentMode || '').toUpperCase()}</div>
  </div>

  <div class="section">
    <div class="section-title">Plot Information</div>
    <div>Plot Number: ${plot.plotNumber}</div>
    <div>Village: ${plot.village}</div>
    <div>Area: ${plot.area} Sq.ft</div>
    <div>Location: ${plot.location || 'N/A'}</div>
  </div>

  <div class="section">
    <div class="section-title">Party Details</div>
    <div>Buyer: ${plot.buyerName || 'N/A'}</div>
    <div>Seller: ${plot.sellerName || 'N/A'}</div>
  </div>

  <div class="section">
    <div class="section-title">Financial Details</div>
    <table>
      <tr><th>Description</th><th>Amount (₹)</th></tr>
      <tr><td>Purchase Price</td><td>₹${(plot.purchasePrice || 0).toLocaleString('en-IN')}</td></tr>
      <tr><td>Sale Price</td><td>₹${(plot.salePrice || 0).toLocaleString('en-IN')}</td></tr>
      <tr><td><strong>Profit/Loss</strong></td><td>₹${(plot.profit || 0).toLocaleString('en-IN')}</td></tr>
      ${gstAmount > 0 ? `<tr><td>GST (${plot.gstPercentage || 0}%)</td><td>₹${gstAmount.toLocaleString('en-IN')}</td></tr>
      <tr><td><strong>Total (with GST)</strong></td><td>₹${(finalAmount).toLocaleString('en-IN')}</td></tr>` : ''}
    </table>
  </div>

  ${plot.buyerPhoto ? `<div class="section"><div class="section-title">Buyer Photo</div><img src="${plot.buyerPhoto}" style="max-width:200px;max-height:200px;border:1px solid #ddd" /></div>` : ''}
  ${plot.buyerSignature ? `<div class="section"><div class="section-title">Buyer Signature</div><img src="${plot.buyerSignature}" style="max-width:300px;max-height:120px;border:1px solid #ddd" /></div>` : ''}
  ${plot.sellerPhoto ? `<div class="section"><div class="section-title">Seller Photo</div><img src="${plot.sellerPhoto}" style="max-width:200px;max-height:200px;border:1px solid #ddd" /></div>` : ''}
  ${plot.sellerSignature ? `<div class="section"><div class="section-title">Seller Signature</div><img src="${plot.sellerSignature}" style="max-width:300px;max-height:120px;border:1px solid #ddd" /></div>` : ''}

  <div style="margin-top:18px;color:#666;font-size:12px">This is an auto-generated receipt. Generated on: ${new Date().toLocaleDateString('en-IN')} ${new Date().toLocaleTimeString('en-IN')}</div>
</body>
</html>`;

    generatePDFfromHTML(receiptHTML, `Plot_Receipt_${plot.plotNumber}_${Date.now()}.pdf`);
  };

  const generateSalesReport = (type = 'all', opts = {}) => {
    // type: 'all' | 'daily' | 'monthly' | 'plot'
    let selected = [...plots];
    let titleExtra = '';
    if (type === 'daily') {
      const d = opts.date || reportDate;
      titleExtra = ` - ${d}`;
      selected = selected.filter(p => p.transactionDate && new Date(p.transactionDate).toISOString().split('T')[0] === new Date(d).toISOString().split('T')[0]);
    } else if (type === 'monthly') {
      const m = opts.month || reportMonth; // format YYYY-MM
      titleExtra = ` - ${m}`;
      if (m) {
        const [yr, mon] = m.split('-').map(Number);
        selected = selected.filter(p => {
          if (!p.transactionDate) return false;
          const d = new Date(p.transactionDate);
          return d.getFullYear() === yr && (d.getMonth() + 1) === mon;
        });
      }
    } else if (type === 'plot') {
      const id = opts.plotId || reportPlotId;
      selected = selected.filter(p => p._id === id || p.plotNumber === id);
      titleExtra = selected[0] ? ` - ${selected[0].plotNumber}` : '';
    }

    const totalSales = selected.reduce((sum, p) => sum + (p.salePrice || 0), 0);
    const totalProfit = selected.reduce((sum, p) => sum + (p.profit || 0), 0);
    const totalGST = selected.reduce((sum, p) => sum + (p.gstAmount || 0), 0);

    const reportHTML = `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Sales Report${titleExtra}</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 30px; color: #333; }
    .header { text-align: center; margin-bottom: 30px; border-bottom: 3px solid #059669; padding-bottom: 20px; }
    .header h1 { margin: 0; color: #059669; font-size: 28px; }
    .summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin: 30px 0; }
    .summary-card { padding: 20px; background: #f0fdf4; border: 2px solid #059669; border-radius: 8px; text-align: center; }
    .summary-card h3 { margin: 0; color: #059669; font-size: 12px; }
    .summary-card .amount { font-size: 24px; font-weight: bold; color: #16a34a; margin-top: 10px; }
    table { width: 100%; border-collapse: collapse; margin: 30px 0; }
    th, td { padding: 12px; text-align: left; border: 1px solid #ddd; }
    th { background: #059669; color: white; font-weight: bold; }
    tr:nth-child(even) { background: #f9fafb; }
    .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 2px solid #059669; color: #666; }
  </style>
</head>
<body>
  <div class="header">
    <h1>SALES & PROFIT REPORT${titleExtra}</h1>
    <p>Samarth Developers Pro Pvt. Ltd.</p>
    <p>Report Generated: ${new Date().toLocaleDateString('en-IN')}</p>
  </div>

  <div class="summary">
    <div class="summary-card">
      <h3>TOTAL SALES</h3>
      <div class="amount">₹${totalSales.toLocaleString('en-IN')}</div>
      <p>${selected.length} transactions</p>
    </div>
    <div class="summary-card">
      <h3>TOTAL PROFIT</h3>
      <div class="amount" style="color: ${totalProfit >= 0 ? '#16a34a' : '#dc2626'};">₹${totalProfit.toLocaleString('en-IN')}</div>
      <p>${totalSales ? ((totalProfit / totalSales) * 100).toFixed(2) : '0.00'}% margin</p>
    </div>
    <div class="summary-card">
      <h3>TOTAL GST</h3>
      <div class="amount">₹${totalGST.toLocaleString('en-IN')}</div>
      <p>Collected GST</p>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Plot No.</th>
        <th>Village</th>
        <th>Buyer</th>
        <th>Purchase Price</th>
        <th>Sale Price</th>
        <th>Profit/Loss</th>
        <th>GST</th>
        <th>Payment Mode</th>
        <th>Date</th>
      </tr>
    </thead>
    <tbody>
      ${selected.map(p => `
      <tr>
        <td>${p.plotNumber}</td>
        <td>${p.village}</td>
        <td>${p.buyerName || '-'}</td>
        <td>₹${(p.purchasePrice || 0).toLocaleString('en-IN')}</td>
        <td>₹${(p.salePrice || 0).toLocaleString('en-IN')}</td>
        <td style="color: ${p.profit >= 0 ? '#16a34a' : '#dc2626'}; font-weight: bold;">₹${(p.profit || 0).toLocaleString('en-IN')}</td>
        <td>₹${(p.gstAmount || 0).toLocaleString('en-IN')}</td>
        <td>${(p.paymentMode || '').toUpperCase()}</td>
        <td>${p.transactionDate ? new Date(p.transactionDate).toLocaleDateString('en-IN') : 'N/A'}</td>
      </tr>
      `).join('')}
    </tbody>
  </table>

  <div class="footer">
    <p>This is an auto-generated report. For detailed records, please contact the accounting department.</p>
  </div>
</body>
</html>`;

    generatePDFfromHTML(reportHTML, `Sales_Report_${type}_${Date.now()}.pdf`);
  };

  // Generate per-plot GST invoice PDF
  const generateGSTInvoice = (plot) => {
    if (!plot) return;
    const gstAmount = plot.gstAmount || 0;
    const taxable = plot.salePrice || 0;
    const invoiceHTML = `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>GST Invoice - ${plot.plotNumber}</title>
  <style>body{font-family:Arial;padding:24px;color:#333} .header{border-bottom:2px solid #0ea5a4;padding-bottom:12px} .details{margin-top:16px} table{width:100%;border-collapse:collapse;margin-top:12px} th,td{padding:8px;border:1px solid #ddd;text-align:left}</style>
</head>
<body>
  <div class="header"><h2>GST INVOICE</h2><p>Samarth Developers Pro Pvt. Ltd.</p></div>
  <div class="details">
    <p><strong>Invoice For:</strong> Plot ${plot.plotNumber}</p>
    <p><strong>Buyer:</strong> ${plot.buyerName || '-'}</p>
    <p><strong>Invoice Date:</strong> ${plot.transactionDate ? new Date(plot.transactionDate).toLocaleDateString('en-IN') : ''}</p>
  </div>
  <table>
    <thead><tr><th>Description</th><th>Amount (₹)</th></tr></thead>
    <tbody>
      <tr><td>Sale Value</td><td>₹${(taxable).toLocaleString('en-IN')}</td></tr>
      <tr><td>GST @ ${plot.gstPercentage || 0}%</td><td>₹${(gstAmount).toLocaleString('en-IN')}</td></tr>
      <tr style="font-weight:bold"><td>Total</td><td>₹${((taxable || 0) + (gstAmount || 0)).toLocaleString('en-IN')}</td></tr>
    </tbody>
  </table>
  <p style="margin-top:18px; color:#666">This is an auto-generated GST invoice.</p>
</body>
</html>`;

    generatePDFfromHTML(invoiceHTML, `GST_Invoice_${plot.plotNumber}_${Date.now()}.pdf`);
  };

  // Generate simplified GSTR-1 ready report for a month (YYYY-MM)
  const generateGSTR1 = (month) => {
    const m = month || reportMonth;
    if (!m) { alert('Please choose a month (YYYY-MM)'); return; }
    const [yr, mon] = m.split('-').map(Number);
    const entries = plots.filter(p => {
      if (!p.transactionDate || !(p.gstAmount > 0)) return false;
      const d = new Date(p.transactionDate);
      return d.getFullYear() === yr && (d.getMonth() + 1) === mon;
    });

    const totalTaxable = entries.reduce((s,p) => s + (p.salePrice || 0), 0);
    const totalGst = entries.reduce((s,p) => s + (p.gstAmount || 0), 0);

    const html = `<!doctype html>
<html>
<head><meta charset="utf-8"><title>GSTR-1 Ready - ${m}</title>
<style>body{font-family:Arial;padding:20px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ddd;padding:8px}</style></head>
<body>
  <h2>GSTR-1 Ready Report - ${m}</h2>
  <p>Total Taxable Value: ₹${totalTaxable.toLocaleString('en-IN')}</p>
  <p>Total GST: ₹${totalGst.toLocaleString('en-IN')}</p>
  <table>
    <thead><tr><th>Invoice Date</th><th>Invoice No.</th><th>Buyer</th><th>Taxable Value</th><th>GST Rate</th><th>GST Amount</th></tr></thead>
    <tbody>
      ${entries.map(e => `
      <tr>
        <td>${new Date(e.transactionDate).toLocaleDateString('en-IN')}</td>
        <td>${e.plotNumber}</td>
        <td>${e.buyerName || '-'}</td>
        <td>₹${(e.salePrice || 0).toLocaleString('en-IN')}</td>
        <td>${e.gstPercentage || 0}%</td>
        <td>₹${(e.gstAmount || 0).toLocaleString('en-IN')}</td>
      </tr>
      `).join('')}
    </tbody>
  </table>
</body>
</html>`;

    generatePDFfromHTML(html, `GSTR1_${m.replace('-','')}_${Date.now()}.pdf`);
  };

  const generateGSTReport = () => {
    const gstPlots = plots.filter(p => p.gstAmount > 0);
    const totalGST = gstPlots.reduce((sum, p) => sum + (p.gstAmount || 0), 0);

    const reportHTML = `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>GST Report</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 30px; color: #333; }
    .header { text-align: center; margin-bottom: 30px; border-bottom: 3px solid #0891b2; padding-bottom: 20px; }
    .header h1 { margin: 0; color: #0891b2; font-size: 28px; }
    .gst-summary { padding: 20px; background: #ecfdf5; border: 2px solid #0891b2; border-radius: 8px; text-align: center; margin: 20px 0; }
    .gst-summary h2 { margin: 0; color: #0891b2; }
    .gst-amount { font-size: 32px; font-weight: bold; color: #0891b2; margin: 15px 0; }
    table { width: 100%; border-collapse: collapse; margin: 30px 0; }
    th, td { padding: 12px; text-align: left; border: 1px solid #ddd; }
    th { background: #0891b2; color: white; font-weight: bold; }
    tr:nth-child(even) { background: #f9fafb; }
    .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 2px solid #0891b2; color: #666; }
  </style>
</head>
<body>
  <div class="header">
    <h1>GST COLLECTION REPORT</h1>
    <p>Samarth Developers Pro Pvt. Ltd.</p>
    <p>Report Generated: ${new Date().toLocaleDateString('en-IN')}</p>
  </div>

  <div class="gst-summary">
    <h2>Total GST Collected</h2>
    <div class="gst-amount">₹${totalGST.toLocaleString('en-IN')}</div>
    <p>From ${gstPlots.length} transactions</p>
  </div>

  <table>
    <thead>
      <tr>
        <th>Date</th>
        <th>Plot No.</th>
        <th>Buyer</th>
        <th>Sale Price</th>
        <th>GST Rate (%)</th>
        <th>GST Amount (₹)</th>
        <th>Total with GST</th>
      </tr>
    </thead>
    <tbody>
      ${gstPlots.map(p => `
      <tr>
        <td>${new Date(p.transactionDate).toLocaleDateString('en-IN')}</td>
        <td>${p.plotNumber}</td>
        <td>${p.buyerName || '-'}</td>
        <td>₹${(p.salePrice || 0).toLocaleString('en-IN')}</td>
        <td>${p.gstPercentage}%</td>
        <td>₹${(p.gstAmount || 0).toLocaleString('en-IN')}</td>
        <td>₹${((p.salePrice || 0) + (p.gstAmount || 0)).toLocaleString('en-IN')}</td>
      </tr>
      `).join('')}
    </tbody>
  </table>

  <div class="footer">
    <p>This GST report is for informational purposes. Please verify with your financial records.</p>
  </div>
</body>
</html>`;

    generatePDFfromHTML(reportHTML, `GST_Report_${Date.now()}.pdf`);
  };

  const filteredPlots = plots.filter(plot => {
    const matchesSearch = [plot.plotNumber, plot.buyerName, plot.village]
      .join(' ')
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesFilter = selectedFilter === 'all' || plot.status?.toLowerCase() === selectedFilter.toLowerCase();
    return matchesSearch && matchesFilter;
  });

  // const handleDownloadReceipt = async (payment) => {
  //   const content = `RECEIPT\nReceipt: ${payment.receiptNumber}\nPlot: ${payment.plotNumber}\nAmount: ₹${payment.amount}`;
  //   const blob = new Blob([content], { type: 'text/plain' });
  //   const url = URL.createObjectURL(blob);
  //   const a = document.createElement('a');
  //   a.href = url;
  //   a.download = `receipt-${payment.receiptNumber}.txt`;
  //   document.body.appendChild(a);
  //   a.click();
  //   document.body.removeChild(a);
  //   URL.revokeObjectURL(url);
  // };

  const generateReceipt = async (plot) => {
    generateDetailedReceipt(plot);
  };

  const exportPlotsCSV = () => {
    try {
      const cols = [t('plotNumber'), t('village'), t('area'), t('buyer'), t('seller'), t('purchasePrice'), t('salePrice'), t('profit'), t('gst'), t('paymentMode'), t('status')];
      const rows = plots.map(p => [p.plotNumber, p.village, p.area, p.buyerName || '', p.sellerName || '', p.purchasePrice || 0, p.salePrice || 0, p.profit || 0, p.gstAmount || 0, p.paymentMode || '', p.status || ''].join(','));
      const csv = [cols.join(','), ...rows].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `plots_export_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export error', err);
      alert('Failed to export plots');
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header Section */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Plot Management Module</h1>
          <p className="text-gray-600 mt-1">Buy/Sell tracking with GST & Digital Receipts</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            <Plus className="h-5 w-5" />
            Add Plot
          </button>
          <button 
            onClick={exportPlotsCSV}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
          >
            <Download className="h-5 w-5" />
            Export
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold uppercase text-blue-700">Total Plots</span>
            <Building className="h-6 w-6 text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-blue-900">{plots.length}</div>
          <div className="text-xs text-blue-600 mt-1">All properties</div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold uppercase text-green-700">Total Sales</span>
            <TrendingUp className="h-6 w-6 text-green-500" />
          </div>
          <div className="text-2xl font-bold text-green-900">₹{(plots.reduce((sum, p) => sum + (p.salePrice || 0), 0) / 100000).toFixed(1)}L</div>
          <div className="text-xs text-green-600 mt-1">Revenue</div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold uppercase text-purple-700">Total Profit</span>
            <DollarSign className="h-6 w-6 text-purple-500" />
          </div>
          <div className="text-2xl font-bold text-purple-900">₹{(plots.reduce((sum, p) => sum + (p.profit || 0), 0) / 100000).toFixed(1)}L</div>
          <div className="text-xs text-purple-600 mt-1">Gains</div>
        </div>

        <div className="bg-gradient-to-br from-cyan-50 to-cyan-100 border border-cyan-200 rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold uppercase text-cyan-700">Total GST</span>
            <FileText className="h-6 w-6 text-cyan-500" />
          </div>
          <div className="text-2xl font-bold text-cyan-900">₹{(plots.reduce((sum, p) => sum + (p.gstAmount || 0), 0) / 100000).toFixed(1)}L</div>
          <div className="text-xs text-cyan-600 mt-1">Collected</div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-4">
        <div className="flex gap-4 border-b">
          <button
            onClick={() => setActiveTab('plots')}
            className={`px-4 py-2 font-semibold border-b-2 transition ${
              activeTab === 'plots'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            📋 All Plots ({plots.length})
          </button>
          <button
            onClick={() => setActiveTab('sales')}
            className={`px-4 py-2 font-semibold border-b-2 transition ${
              activeTab === 'sales'
                ? 'border-green-600 text-green-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            📊 Sales Report
          </button>
          <button
            onClick={() => setActiveTab('gst')}
            className={`px-4 py-2 font-semibold border-b-2 transition ${
              activeTab === 'gst'
                ? 'border-cyan-600 text-cyan-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            🧾 GST Report
          </button>
        </div>
      </div>

      {/* All Plots Tab */}
      {activeTab === 'plots' && (
        <>
          {/* Search and Filter */}
          <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6">
            <div className="flex gap-3">
              <input 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)} 
                placeholder="Search by plot, village, or buyer..." 
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select 
                value={selectedFilter} 
                onChange={(e) => setSelectedFilter(e.target.value)} 
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="all">All Status</option>
                <option value="available">Available</option>
                <option value="sold">Sold</option>
              </select>
            </div>
          </div>

          {/* Plots List */}
          <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-white px-6 py-4 border-b border-gray-100 rounded-t-2xl">
              <h3 className="text-lg font-semibold text-gray-900">Plots List</h3>
            </div>

            {filteredPlots.length === 0 ? (
              <div className="p-12 text-center bg-gray-50">
                <Building className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                <p className="text-gray-600 font-medium">No plots found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-gray-200">
                      <th className="px-6 py-3 text-left text-xs font-bold uppercase text-gray-700 whitespace-nowrap">Plot</th>
                      <th className="px-6 py-3 text-left text-xs font-bold uppercase text-gray-700 whitespace-nowrap">Buyer / Seller</th>
                      <th className="px-6 py-3 text-left text-xs font-bold uppercase text-gray-700 whitespace-nowrap">Location</th>
                      <th className="px-6 py-3 text-right text-xs font-bold uppercase text-gray-700 whitespace-nowrap">Pricing</th>
                      <th className="px-6 py-3 text-center text-xs font-bold uppercase text-gray-700 whitespace-nowrap">Documents</th>
                      <th className="px-6 py-3 text-center text-xs font-bold uppercase text-gray-700 whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredPlots.map(plot => (
                      <tr key={plot._id} className="hover:bg-blue-50 transition-colors">
                        {/* Plot Details */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <p className="text-sm font-bold text-gray-900">{plot.plotNumber}</p>
                            <p className="text-xs text-gray-600">{plot.area} sq.ft</p>
                            <p className="text-xs text-gray-500 mt-1">{plot.transactionDate ? new Date(plot.transactionDate).toLocaleDateString('en-IN') : 'N/A'}</p>
                          </div>
                        </td>

                        {/* Buyer/Seller */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <span className="text-blue-600 font-bold text-sm">B:</span>
                              <span className="text-sm font-semibold text-gray-900">{plot.buyerName || 'N/A'}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-green-600 font-bold text-sm">S:</span>
                              <span className="text-sm font-semibold text-gray-900">{plot.sellerName || 'N/A'}</span>
                            </div>
                          </div>
                        </td>

                        {/* Location */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <p className="text-sm font-semibold text-gray-900 flex items-center gap-1">
                              <MapPin className="h-4 w-4 text-red-500" />
                              {plot.village}
                            </p>
                            <p className="text-xs text-gray-600">{plot.location || 'No address'}</p>
                          </div>
                        </td>

                        {/* Pricing */}
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <div className="space-y-1">
                            <p className="text-xs text-gray-600">₹{(plot.purchasePrice || 0).toLocaleString('en-IN')}</p>
                            <p className="text-xs font-bold text-green-700">₹{(plot.salePrice || 0).toLocaleString('en-IN')}</p>
                            <p className="text-xs font-bold" style={{color: plot.profit >= 0 ? '#16a34a' : '#dc2626'}}>
                              {plot.profit >= 0 ? '+' : ''}₹{(plot.profit || 0).toLocaleString('en-IN')}
                            </p>
                            <p className="text-xs text-gray-700 mt-2 font-semibold">{plot.paymentMode?.toUpperCase()}</p>
                          </div>
                        </td>

                        {/* Documents */}
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <div className="flex gap-2 justify-center">
                            {plot.buyerPhoto ? (
                              <div className="flex flex-col items-center" title="Buyer Photo">
                                <img src={plot.buyerPhoto} alt="Buyer" className="w-10 h-10 rounded border border-blue-300 object-cover" />
                                <p className="text-xs text-blue-600 mt-1 font-bold">BP</p>
                              </div>
                            ) : (
                              <div className="w-10 h-10 rounded border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 text-xs">-</div>
                            )}
                            {plot.buyerSignature ? (
                              <div className="flex flex-col items-center" title="Buyer Signature">
                                <img src={plot.buyerSignature} alt="Buyer Sig" className="w-10 h-10 rounded border border-blue-300 object-cover" />
                                <p className="text-xs text-blue-600 mt-1 font-bold">BS</p>
                              </div>
                            ) : (
                              <div className="w-10 h-10 rounded border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 text-xs">-</div>
                            )}
                            {plot.sellerPhoto ? (
                              <div className="flex flex-col items-center" title="Seller Photo">
                                <img src={plot.sellerPhoto} alt="Seller" className="w-10 h-10 rounded border border-green-300 object-cover" />
                                <p className="text-xs text-green-600 mt-1 font-bold">SP</p>
                              </div>
                            ) : (
                              <div className="w-10 h-10 rounded border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 text-xs">-</div>
                            )}
                            {plot.sellerSignature ? (
                              <div className="flex flex-col items-center" title="Seller Signature">
                                <img src={plot.sellerSignature} alt="Seller Sig" className="w-10 h-10 rounded border border-green-300 object-cover" />
                                <p className="text-xs text-green-600 mt-1 font-bold">SS</p>
                              </div>
                            ) : (
                              <div className="w-10 h-10 rounded border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 text-xs">-</div>
                            )}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <div className="flex gap-2 justify-center">
                            <button 
                              onClick={() => { setSelectedPlot(plot); setShowViewModal(true); }}
                              title="View Details"
                              className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => generateReceipt(plot)}
                              title="Download PDF"
                              className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition"
                            >
                              <Download className="h-4 w-4" />
                            </button>
                            <button 
                              title="Delete"
                              onClick={() => {
                                if (window.confirm('Delete this plot?')) {
                                  setPlots(plots.filter(p => p._id !== plot._id));
                                }
                              }}
                              className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Sales Report Tab */}
      {activeTab === 'sales' && (
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6">
          <div className="flex items-center gap-4">
            <FileText className="h-14 w-14 text-green-600" />
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-gray-900 mb-1">Sales & Profit Report</h3>
              <p className="text-gray-600">Generate daily, monthly or plot-wise sales summaries, profit-loss and export as PDF.</p>
            </div>
            <div className="flex items-center gap-2">
              <select value={reportType} onChange={(e) => setReportType(e.target.value)} className="border px-3 py-2 rounded-lg">
                <option value="all">All Transactions</option>
                <option value="daily">Daily</option>
                <option value="monthly">Monthly</option>
                <option value="plot">Plot-wise</option>
              </select>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3">
            {reportType === 'daily' && (
              <input type="date" value={reportDate} onChange={(e) => setReportDate(e.target.value)} className="border px-3 py-2 rounded-lg col-span-1" />
            )}
            {reportType === 'monthly' && (
              <input type="month" value={reportMonth} onChange={(e) => setReportMonth(e.target.value)} className="border px-3 py-2 rounded-lg col-span-1" />
            )}
            {reportType === 'plot' && (
              <select value={reportPlotId} onChange={(e) => setReportPlotId(e.target.value)} className="border px-3 py-2 rounded-lg col-span-1">
                <option value="">Select Plot</option>
                {plots.map(p => (
                  <option key={p._id} value={p._id}>{p.plotNumber} — {p.buyerName || '—'}</option>
                ))}
              </select>
            )}
            <div className="col-span-3 flex gap-2 mt-2">
              <button onClick={() => generateSalesReport(reportType, { date: reportDate, month: reportMonth, plotId: reportPlotId })} className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold">
                <Download className="h-4 w-4" /> Generate Report
              </button>
              <button onClick={() => generateGSTReport()} className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 font-semibold">
                <Download className="h-4 w-4" /> GST Collection PDF
              </button>
              <button onClick={() => generateGSTR1(reportMonth)} className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold">
                <Download className="h-4 w-4" /> GSTR-1 (Monthly)
              </button>
              {reportType === 'plot' && reportPlotId && (
                <button onClick={() => {
                  const p = plots.find(x => x._id === reportPlotId);
                  generateGSTInvoice(p);
                }} className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 font-semibold">
                  Invoice (Plot)
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* GST Report Tab */}
      {activeTab === 'gst' && (
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-8 text-center">
          <FileText className="h-16 w-16 mx-auto mb-4 text-cyan-600" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">GST Collection Report</h3>
          <p className="text-gray-600 mb-6">Download detailed GST breakdown for all transactions</p>
          <button 
            onClick={generateGSTReport}
            className="inline-flex items-center gap-2 px-6 py-3 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 font-semibold transition-colors"
          >
            <Download className="h-5 w-5" />
            Generate GST Report
          </button>
        </div>
      )}

      {/* Add Plot Form Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">{t('addNewPlot')}</h2>
              <button onClick={() => setShowAddForm(false)} className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded">
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Basic Info */}
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900 border-b pb-2">{t('plotInformation')}</h3>
                <div className="grid grid-cols-2 gap-3">
                  <input type="text" name="plotNumber" placeholder={t('plotNumber') + ' *'} value={formData.plotNumber} onChange={handleInputChange} className="border px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                  <select name="village" value={formData.village} onChange={handleInputChange} className="border px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white">
                    {villageOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  <input type="number" name="area" placeholder={t('areaSqFt')} value={formData.area} onChange={handleInputChange} className="border px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                  <input type="text" name="location" placeholder={t('location')} value={formData.location} onChange={handleInputChange} className="border px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                </div>
              </div>

              {/* Party Details */}
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900 border-b pb-2">{t('buyerSellerDetails')}</h3>
                <div className="grid grid-cols-2 gap-3">
                  <input type="text" name="buyerName" placeholder={t('buyerName')} value={formData.buyerName} onChange={handleInputChange} className="border px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                  <input type="text" name="sellerName" placeholder={t('sellerName')} value={formData.sellerName} onChange={handleInputChange} className="border px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                </div>

                {/* Buyer Photo & Signature */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="font-semibold text-blue-900 mb-3">{t('buyerDocuments')}</p>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="border-2 border-dashed border-blue-300 rounded-lg p-3 text-center cursor-pointer hover:bg-blue-100">
                      <Camera className="h-5 w-5 mx-auto mb-2 text-blue-500" />
                      <span className="text-sm text-blue-700">{t('buyerPhoto')}</span>
                      {formData.buyerPhoto && <p className="text-xs text-green-600 mt-1">✓ Added</p>}
                      <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'buyerPhoto')} className="hidden" />
                    </label>
                    <label className="border-2 border-dashed border-blue-300 rounded-lg p-3 text-center cursor-pointer hover:bg-blue-100">
                      <Camera className="h-5 w-5 mx-auto mb-2 text-blue-500" />
                      <span className="text-sm text-blue-700">{t('buyerSignature')}</span>
                      {formData.buyerSignature && <p className="text-xs text-green-600 mt-1">✓ Added</p>}
                      <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'buyerSignature')} className="hidden" />
                    </label>
                  </div>
                </div>

                {/* Seller Photo & Signature */}
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="font-semibold text-green-900 mb-3">{t('sellerDocuments')}</p>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="border-2 border-dashed border-green-300 rounded-lg p-3 text-center cursor-pointer hover:bg-green-100">
                      <Camera className="h-5 w-5 mx-auto mb-2 text-green-500" />
                      <span className="text-sm text-green-700">{t('sellerPhoto')}</span>
                      {formData.sellerPhoto && <p className="text-xs text-green-600 mt-1">✓ Added</p>}
                      <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'sellerPhoto')} className="hidden" />
                    </label>
                    <label className="border-2 border-dashed border-green-300 rounded-lg p-3 text-center cursor-pointer hover:bg-green-100">
                      <Camera className="h-5 w-5 mx-auto mb-2 text-green-500" />
                      <span className="text-sm text-green-700">{t('sellerSignature')}</span>
                      {formData.sellerSignature && <p className="text-xs text-green-600 mt-1">✓ Added</p>}
                      <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'sellerSignature')} className="hidden" />
                    </label>
                  </div>
                </div>
              </div>

              {/* Financial Details */}
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900 border-b pb-2">{t('financialDetails')}</h3>
                <div className="grid grid-cols-2 gap-3">
                  <input type="number" name="purchasePrice" placeholder={t('purchasePrice')} value={formData.purchasePrice} onChange={handleInputChange} className="border px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                  <input type="number" name="salePrice" placeholder={t('salePrice')} value={formData.salePrice} onChange={handleInputChange} className="border px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                </div>
                
                {/* Auto-calculated Profit */}
                {(formData.purchasePrice || formData.salePrice) && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mt-3">
                    <p className="text-sm text-gray-700">
                      <strong>Profit/Loss:</strong> <span className={calculateProfit() >= 0 ? 'text-green-700' : 'text-red-700'}>₹{calculateProfit().toLocaleString('en-IN')}</span>
                    </p>
                  </div>
                )}
              </div>

              {/* GST Settings */}
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900 border-b pb-2">GST Settings</h3>
                <div className="flex items-center justify-between bg-blue-50 border border-blue-200 p-3 rounded-lg">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={gstEnabled} onChange={() => setGstEnabled(!gstEnabled)} className="rounded" />
                    <span className="font-semibold text-gray-700">Enable GST</span>
                  </label>
                  {gstEnabled && (
                    <div className="flex items-center gap-2">
                      <input type="number" name="gstPercentage" placeholder="GST %" value={formData.gstPercentage} onChange={handleInputChange} className="border px-3 py-1 rounded w-20 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                      <span className="text-sm text-gray-600">GST: ₹{calculateGST().toLocaleString('en-IN')}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Payment & Transaction */}
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900 border-b pb-2">Payment & Transaction</h3>
                <div className="grid grid-cols-2 gap-3">
                  <select name="paymentMode" value={formData.paymentMode} onChange={handleInputChange} className="border px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none">
                    <option value="cash">💵 Cash</option>
                    <option value="gpay">📱 Google Pay</option>
                    <option value="phonepe">📱 PhonePe</option>
                  </select>
                  <input type="date" name="transactionDate" value={formData.transactionDate} onChange={handleInputChange} className="border px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t">
                <button onClick={savePlot} className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
                  {t('savePlot')}
                </button>
                <button onClick={() => setShowAddForm(false)} className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg font-semibold hover:bg-gray-400 transition-colors">
                  {t('cancel')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Plot Modal */}
      {showViewModal && selectedPlot && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">{t('plotDetails')} - {selectedPlot.plotNumber}</h2>
              <button onClick={() => setShowViewModal(false)} className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded">
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Plot Photo - Large Display */}
              {selectedPlot.photo && (
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-gray-200 rounded-lg p-4">
                  <p className="text-sm font-bold text-gray-700 mb-4 text-center">🏗️ {t('plotPhoto')}</p>
                  <img src={selectedPlot.photo} alt="Plot" className="w-full max-h-80 rounded-lg border-2 border-gray-300 object-cover shadow-lg" />
                </div>
              )}

              {/* Plot Information */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-bold text-blue-900 mb-3 flex items-center gap-2">
                  <Building className="h-5 w-5" /> {t('plotInformation')}
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600 font-semibold">{t('plotNumber')}</p>
                    <p className="text-lg font-bold text-gray-900">{selectedPlot.plotNumber}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 font-semibold">{t('area')}</p>
                    <p className="text-lg font-bold text-gray-900">{selectedPlot.area} Sq.ft</p>
                  </div>
                  <div>
                    <p className="text-gray-600 font-semibold">{t('location')}</p>
                    <p className="text-gray-900 font-medium">{selectedPlot.location || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 font-semibold">{t('villageTown')}</p>
                    <p className="text-gray-900 font-medium">{selectedPlot.village}</p>
                  </div>
                </div>
              </div>

              {/* Party Details */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-bold text-green-900 mb-3 flex items-center gap-2">
                  👥 {t('buyerSellerDetails')}
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600 font-semibold">{t('buyerName')}</p>
                    <p className="text-gray-900 font-bold text-lg">{selectedPlot.buyerName || '-'}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 font-semibold">{t('sellerName')}</p>
                    <p className="text-gray-900 font-bold text-lg">{selectedPlot.sellerName || '-'}</p>
                  </div>
                </div>
              </div>

              {/* Financial Details */}
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <h3 className="font-bold text-purple-900 mb-3 flex items-center gap-2">
                  <DollarSign className="h-5 w-5" /> {t('financialDetails')}
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600 font-semibold">{t('purchasePrice')}</p>
                    <p className="text-lg font-bold text-gray-900">₹{selectedPlot.purchasePrice?.toLocaleString('en-IN')}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 font-semibold">{t('salePrice')}</p>
                    <p className="text-lg font-bold text-green-700">₹{selectedPlot.salePrice?.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-gray-600 font-semibold">{t('profitLoss')}</p>
                    <p className="text-xl font-bold" style={{color: selectedPlot.profit >= 0 ? '#16a34a' : '#dc2626'}}>
                      {selectedPlot.profit >= 0 ? '+' : ''}₹{selectedPlot.profit?.toLocaleString('en-IN')}
                    </p>
                  </div>
                  {selectedPlot.gstAmount > 0 && (
                    <div>
                      <p className="text-gray-600 font-semibold">{t('gstAmount')}</p>
                      <p className="text-lg font-bold text-gray-900">₹{selectedPlot.gstAmount?.toLocaleString('en-IN')}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Transaction Details */}
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <h3 className="font-bold text-orange-900 mb-3">{t('transactionDetails')}</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600 font-semibold">{t('paymentMode')}</p>
                    <p className="text-gray-900 font-bold text-lg">{selectedPlot.paymentMode?.toUpperCase()}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 font-semibold">Transaction Date</p>
                    <p className="text-gray-900 font-bold text-lg">{new Date(selectedPlot.transactionDate).toLocaleDateString('en-IN')}</p>
                  </div>
                </div>
              </div>

              {selectedPlot.signature && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                  <p className="text-sm font-bold text-gray-700 mb-4">Transaction Signature</p>
                  <img src={selectedPlot.signature} alt="Signature" className="max-h-48 mx-auto rounded-lg border-2 border-gray-300 shadow-md" />
                </div>
              )}

              {/* Buyer Documents */}
              {(selectedPlot.buyerPhoto || selectedPlot.buyerSignature) && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                  <h4 className="font-bold text-blue-900 mb-4 text-base">📸 Buyer Documents</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {selectedPlot.buyerPhoto && (
                      <div className="bg-white rounded-lg p-3 border border-blue-100">
                        <p className="text-xs font-bold text-gray-600 mb-3 text-center">Buyer Photo</p>
                        <img src={selectedPlot.buyerPhoto} alt="Buyer identity document" className="w-full h-64 rounded-lg border border-gray-300 object-cover shadow-sm" />
                      </div>
                    )}
                    {selectedPlot.buyerSignature && (
                      <div className="bg-white rounded-lg p-3 border border-blue-100">
                        <p className="text-xs font-bold text-gray-600 mb-3 text-center">Buyer Signature</p>
                        <img src={selectedPlot.buyerSignature} alt="Buyer Signature" className="w-full h-64 rounded-lg border border-gray-300 object-cover shadow-sm" />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Seller Documents */}
              {(selectedPlot.sellerPhoto || selectedPlot.sellerSignature) && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                  <h4 className="font-bold text-green-900 mb-4 text-base">📸 Seller Documents</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {selectedPlot.sellerPhoto && (
                      <div className="bg-white rounded-lg p-3 border border-green-100">
                        <p className="text-xs font-bold text-gray-600 mb-3 text-center">Seller Photo</p>
                        <img src={selectedPlot.sellerPhoto} alt="Seller identity document" className="w-full h-64 rounded-lg border border-gray-300 object-cover shadow-sm" />
                      </div>
                    )}
                    {selectedPlot.sellerSignature && (
                      <div className="bg-white rounded-lg p-3 border border-green-100">
                        <p className="text-xs font-bold text-gray-600 mb-3 text-center">Seller Signature</p>
                        <img src={selectedPlot.sellerSignature} alt="Seller Signature" className="w-full h-64 rounded-lg border border-gray-300 object-cover shadow-sm" />
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-4 border-t">
                <button onClick={() => generateReceipt(selectedPlot)} className="flex-1 bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-2">
                  <Download className="h-5 w-5" />
                  Download PDF Receipt
                </button>
                <button onClick={() => setShowViewModal(false)} className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg font-semibold hover:bg-gray-400 transition-colors">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlotManagement;

