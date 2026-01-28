import React, { useMemo, useState, useEffect } from 'react';
import { FileText, User, Phone, Mail, MapPin, Landmark, Hash, Ruler, IndianRupee, CreditCard, Calendar, Download, Printer, CheckCircle2, AlertCircle, Trash2, Eye } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const modes = ['GPay', 'PhonePe', 'Cash', 'Bank Transfer'];

const translations = {
  en: {
    saving: 'Saving...',
    title: 'Advance Booking Memo (Esarat Payment Receipt)',
    subtitle: 'Record advance/token amount and generate official receipt',
    customerDetails: 'Customer Details',
    customerName: 'Customer Name',
    mobileNumber: 'Mobile Number',
    email: 'Email',
    propertyDetails: 'Property Details',
    village: 'Village',
    surveyNumber: 'Survey Number',
    area: 'Area',
    paymentDetails: 'Payment Details',
    totalDealAmount: 'Total Deal Amount',
    advanceAmount: 'Advance (Esarat) Amount',
    remainingBalance: 'Remaining Balance (auto)',
    paymentMode: 'Payment Mode',
    paymentDateTime: 'Payment Date & Time (auto)',
    saveButton: 'Save & Generate Receipt',
    receiptPreview: 'Receipt Preview',
    fillFormPreview: 'Fill the form to preview the receipt. After save, official receipt number will appear here.',
    receiptNo: 'Receipt No.',
    dateTime: 'Date & Time',
    customer: 'Customer',
    property: 'Property',
    dealAmount: 'Deal Amount',
    advancePaid: 'Advance Paid',
    balance: 'Balance',
    paymentModeLabel: 'Payment Mode',
    paymentRecorded: 'Esarat payment recorded successfully.',
    viewDownloadMemo: 'View / Download Memo',
    openPDF: 'Open PDF',
    emailSent: 'Email sent',
    emailNotSent: 'Email not sent',
    whatsappSent: 'WhatsApp sent',
    whatsappNotSent: 'WhatsApp not sent',
    savedAdvanceBookings: 'Saved Advance Bookings',
    savedAdvanceBookingsSub: 'All recorded customer advance payments and details',
    columns: {
      receiptNo: 'Receipt No.',
      customerName: 'Customer Name',
      phone: 'Phone',
      village: 'Village',
      dealAmount: 'Deal Amount',
      advancePaid: 'Advance Paid',
      balance: 'Balance',
      paymentMode: 'Payment Mode',
      date: 'Date',
      status: 'Status',
      actions: 'Actions'
    },
    view: 'View',
    downloadMemo: 'Download memo',
    delete: 'Delete',
    fullDetails: 'Full Details',
    customerInformation: 'Customer Information',
    propertyInformation: 'Property Details',
    paymentInformation: 'Payment Information',
    transactionDetails: 'Transaction Details',
    messageDelivery: 'Message Delivery',
    emailNotification: 'Email Notification',
    whatsappMessage: 'WhatsApp Message',
    downloadMemoPDF: 'Download Memo PDF',
    close: 'Close',
    english: 'English',
    marathi: 'मराठी'
  },
  mr: {
  saving: 'सुरक्षित करत आहे...',
    title: 'अ\u200dॅडव्हान्स बुकिंग मेमो (इसारत पावती)',
    subtitle: 'इसारत/टोकन रक्\u200dकम नोंदवा आणि अधिकृत पावती जनरेट करा',
    customerDetails: 'ग्राहक तपशील',
    customerName: 'ग्राहकाचे नाव',
    mobileNumber: 'मोबाईल नंबर',
    email: 'ई-मेल',
    propertyDetails: 'मालमत्ता तपशील',
    village: 'गाव',
    surveyNumber: 'सर्व्हे नंबर',
    area: 'क्षेत्रफळ',
    paymentDetails: 'पेमेंट तपशील',
    totalDealAmount: 'एकूण करार रक्कम',
    advanceAmount: 'इसारत (अ\u200dॅडव्हान्स) रक्कम',
    remainingBalance: 'उर्वरित शिल्लक (स्वतः)',
    paymentMode: 'देय पद्धत',
    paymentDateTime: 'देय तारीख व वेळ (स्वतः)',
    saveButton: 'सुरक्षित करा व पावती तयार करा',
    receiptPreview: 'पावती पूर्वावलोकन',
    fillFormPreview: 'पावती पूर्वावलोकनासाठी फॉर्म भरा. जतन केल्यानंतर अधिकृत पावती क्रमांक येथे दिसेल.',
    receiptNo: 'पावती क्र.',
    dateTime: 'तारीख व वेळ',
    customer: 'ग्राहक',
    property: 'मालमत्ता',
    dealAmount: 'करार रक्कम',
    advancePaid: 'बाजूलेली इसारत',
    balance: 'शिल्लक',
    paymentModeLabel: 'देय पद्धत',
    paymentRecorded: 'इसारत नोंदवली गेली आहे.',
    viewDownloadMemo: 'मेमो पाहा / डाउनलोड करा',
    openPDF: 'PDF उघडा',
    emailSent: 'ई-मेल पाठवले',
    emailNotSent: 'ई-मेल पाठवले नाही',
    whatsappSent: 'व्हॉट्सअ\u200dॅप पाठवला',
    whatsappNotSent: 'व्हॉट्सअ\u200dॅप पाठवला नाही',
    savedAdvanceBookings: 'जतन केलेल्या इसारत नोंदी',
    savedAdvanceBookingsSub: 'सर्व नोंदवलेल्या ग्राहक इसारत व तपशील',
    columns: {
      receiptNo: 'पावती क्र.',
      customerName: 'ग्राहकाचे नाव',
      phone: 'फोन',
      village: 'गाव',
      dealAmount: 'करार रक्कम',
      advancePaid: 'इसारत',
      balance: 'शिल्लक',
      paymentMode: 'देय पद्धत',
      date: 'तारीख',
      status: 'स्थिती',
      actions: 'क्रिया'
    },
    view: 'पहा',
    downloadMemo: 'मेमो डाउनलोड करा',
    delete: 'हटवा',
    fullDetails: 'पूर्ण तपशील',
    customerInformation: 'ग्राहक माहिती',
    propertyInformation: 'मालमत्ता तपशील',
    paymentInformation: 'पेमेंट माहिती',
    transactionDetails: 'व्यवहार तपशील',
    messageDelivery: 'संदेश वितरण',
    emailNotification: 'ई-मेल सूचिती',
    whatsappMessage: 'व्हॉट्सअ\u200dॅप संदेश',
    downloadMemoPDF: 'मेमो PDF डाउनलोड करा',
    close: 'बंद करा',
    english: 'English',
    marathi: 'मराठी'
  }
};

const formatINR = (val) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(val || 0);

const AdvanceBookingMemo = () => {
  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    village: '',
    surveyNumber: '',
    area: '',
    dealAmount: '',
    advanceAmount: '',
    paymentMode: 'GPay'
  });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const { language } = useLanguage();

  const t = (key) => {
    try {
      const parts = key.split('.');
      const langKey = language === 'marathi' ? 'mr' : 'en';
      let obj = translations[langKey] || translations.en;
      for (const p of parts) {
        obj = obj[p];
        if (obj === undefined) return translations.en[key] || key;
      }
      return obj;
    } catch (e) {
      return translations.en[key] || key;
    }
  };

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('advanceBookingHistory');
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (err) {
      console.error('Error loading history:', err);
    }
  }, []);

  const balance = useMemo(() => {
    const total = parseFloat(form.dealAmount) || 0;
    const adv = parseFloat(form.advanceAmount) || 0;
    return Math.max(total - adv, 0);
  }, [form.dealAmount, form.advanceAmount]);

  const paymentDateTime = useMemo(() => {
    const date = result?.date || result?.transactionDate;
    return date ? new Date(date) : new Date();
  }, [result?.date, result?.transactionDate]);

  const onChange = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const payload = {
        customerName: form.customerName,
        customerPhone: form.customerPhone,
        customerEmail: form.customerEmail,
        plotNumber: form.surveyNumber, // store survey number here
        village: form.village,
        location: form.area, // store area in location
        amount: parseFloat(form.advanceAmount) || 0,
        transactionType: 'Advance In',
        category: 'Advance Received',
        paymentMode: form.paymentMode,
        transactionDate: new Date().toISOString(),
        description: `Advance booking memo (Esarat) for Survey ${form.surveyNumber}, Village ${form.village}. Deal: ${formatINR(parseFloat(form.dealAmount)||0)}, Advance: ${formatINR(parseFloat(form.advanceAmount)||0)}, Balance: ${formatINR(balance)}.`,
        notes: JSON.stringify({
          dealAmount: parseFloat(form.dealAmount) || 0,
          advanceAmount: parseFloat(form.advanceAmount) || 0,
          balance
        })
      };

      const res = await fetch('https://property-backend-new.onrender.com/api/advance-transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        const errorMessage = errorData.error || errorData.message || 'Failed to create advance booking';
        throw new Error(errorMessage);
      }

      const data = await res.json();
      // include memo url and delivery flags in result shown to user
      const tx = data.transaction || {};
      const enriched = {
        ...tx,
        memoUrl: data.memoUrl,
        emailSent: !!data.emailSent,
        whatsappSent: !!data.whatsappSent
      };
      setResult(enriched);

      // Save to history in localStorage
      const newRecord = {
        id: tx._id || `ADV-${Date.now()}`,
        transactionId: tx.receiptNumber || tx.transactionId || `ADV-${Date.now()}`,
        customerName: form.customerName,
        customerPhone: form.customerPhone,
        customerEmail: form.customerEmail,
        village: form.village,
        surveyNumber: form.surveyNumber,
        area: form.area,
        dealAmount: parseFloat(form.dealAmount) || 0,
        advanceAmount: parseFloat(form.advanceAmount) || 0,
        balance: balance,
        paymentMode: form.paymentMode,
        transactionDate: tx.date || tx.transactionDate || new Date().toISOString(),
        memoUrl: data.memoUrl,
        emailSent: !!data.emailSent,
        whatsappSent: !!data.whatsappSent,
        savedAt: new Date().toISOString()
      };

      const updated = [newRecord, ...history];
      setHistory(updated);
      localStorage.setItem('advanceBookingHistory', JSON.stringify(updated));

      // Reset form after successful save
      setForm({
        customerName: '',
        customerPhone: '',
        customerEmail: '',
        village: '',
        surveyNumber: '',
        area: '',
        dealAmount: '',
        advanceAmount: '',
        paymentMode: 'GPay'
      });
      // close the modal if open
      try { setShowFormModal(false); } catch (e) {}
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRecord = (id) => {
    const updated = history.filter(r => r.id !== id);
    setHistory(updated);
    localStorage.setItem('advanceBookingHistory', JSON.stringify(updated));
    if (selectedRecord?.id === id) {
      setSelectedRecord(null);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="p-6 space-y-6">
      {/* Form & Receipt Section */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="p-6 bg-gradient-to-r from-indigo-600 to-blue-600 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-white/20 rounded-xl"><FileText size={28} /></div>
            <div>
              <h1 className="text-2xl font-bold">{t('title')}</h1>
              <p className="text-indigo-100 text-sm">{t('subtitle')}</p>
            </div>
          </div>
          
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Form (open via button) */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 flex items-center justify-center">
            <div className="text-center">
              <h3 className="font-semibold text-gray-800 mb-2">{t('saveButton')}</h3>
              <p className="text-sm text-gray-600 mb-4">Click the button to open the Advance Booking form.</p>
              <button onClick={() => setShowFormModal(true)} className="px-4 py-3 bg-indigo-600 text-white rounded-xl">Open Advance Booking Form</button>
            </div>
          </div>

          {/* Receipt Preview */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800 flex items-center"><FileText className="mr-2 text-indigo-600" size={18}/> {t('receiptPreview')}</h3>
              <button onClick={handlePrint} className="px-3 py-2 text-sm rounded-lg border border-gray-300 hover:bg-gray-50 flex items-center">
                <Printer size={16} className="mr-2"/> Print
              </button>
            </div>

            {!result ? (
              <div className="text-gray-500 text-sm">{t('fillFormPreview')}</div>
            ) : (
              <div className="border rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="text-xs text-gray-500">{t('receiptNo')}</div>
                    <div className="font-semibold">{result.receiptNumber || result.transactionId || '—'}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-gray-500">{t('dateTime')}</div>
                    <div className="font-semibold">{new Date(result.date || result.transactionDate || Date.now()).toLocaleString()}</div>
                  </div>
                </div>
                <div className="h-px bg-gray-200 my-3"/>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-gray-500">{t('customer')}</div>
                    <div className="font-medium">{result.customerName}</div>
                    <div className="text-gray-600">{result.customerPhone}</div>
                    {result.customerEmail && <div className="text-gray-600">{result.customerEmail}</div>}
                  </div>
                  <div>
                    <div className="text-gray-500">{t('property')}</div>
                    <div className="font-medium">Village: {result.village || form.village}</div>
                    <div className="text-gray-600">Survey: {result.plotNumber || form.surveyNumber}</div>
                    <div className="text-gray-600">Area: {result.location || form.area}</div>
                  </div>
                </div>
                <div className="h-px bg-gray-200 my-3"/>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <div className="text-gray-500">{t('dealAmount')}</div>
                    <div className="font-semibold">{formatINR(parseFloat(form.dealAmount)||0)}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">{t('advancePaid')}</div>
                    <div className="font-semibold text-green-700">{formatINR(result.amount)}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">{t('balance')}</div>
                    <div className="font-semibold">{formatINR(balance)}</div>
                  </div>
                </div>
                <div className="h-px bg-gray-200 my-3"/>
                <div className="text-sm">
                  <div className="text-gray-500">{t('paymentModeLabel')}</div>
                  <div className="font-medium">{result.paymentMode}</div>
                </div>
                <div className="mt-4 flex items-center text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2 text-sm">
                  <CheckCircle2 size={18} className="mr-2"/> {t('paymentRecorded')}
                </div>
                {/* Memo actions & delivery status */}
                {result.memoUrl && (
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <a href={result.memoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                        <Download size={16} className="mr-2"/> {t('viewDownloadMemo')}
                      </a>
                      <button onClick={() => window.open(result.memoUrl, '_blank')} className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                        <Printer size={14} className="mr-2"/> Open PDF
                      </button>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center text-sm">
                        <Mail size={16} className={`mr-2 ${result.emailSent ? 'text-green-600' : 'text-gray-400'}`} />
                        <span className={`${result.emailSent ? 'text-green-700' : 'text-gray-500'}`}>{result.emailSent ? t('emailSent') : t('emailNotSent')}</span>
                      </div>
                      <div className="flex items-center text-sm">
                        <Phone size={16} className={`mr-2 ${result.whatsappSent ? 'text-green-600' : 'text-gray-400'}`} />
                        <span className={`${result.whatsappSent ? 'text-green-700' : 'text-gray-500'}`}>{result.whatsappSent ? t('whatsappSent') : t('whatsappNotSent')}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Dashboard / History Table */}
      {/* Form Modal */}
      {showFormModal && (
        <div className="fixed inset-0 bg-black/50 flex items-start justify-center p-6 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-4 bg-gradient-to-r from-indigo-600 to-blue-600 text-white flex items-center justify-between sticky top-0 rounded-t-2xl">
              <h3 className="font-semibold text-lg">{t('saveButton')}</h3>
              <button onClick={() => setShowFormModal(false)} className="text-white hover:bg-white/20 p-2 rounded-lg">✕</button>
            </div>

            <div className="p-6">
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Customer Info */}
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-5">
                  <h3 className="font-semibold text-gray-800 mb-4 flex items-center"><User className="mr-2 text-indigo-600" size={18}/> {t('customerDetails')}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-gray-700">{t('customerName')}</label>
                      <input className="mt-1 w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-indigo-500" value={form.customerName} onChange={onChange('customerName')} required placeholder={t('customerName')} />
                    </div>
                    <div>
                      <label className="text-sm text-gray-700">{t('mobileNumber')}</label>
                      <input className="mt-1 w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-indigo-500" value={form.customerPhone} onChange={onChange('customerPhone')} required placeholder="10-digit mobile" pattern="^[0-9]{10}$" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="text-sm text-gray-700">{t('email')}</label>
                      <input type="email" className="mt-1 w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-indigo-500" value={form.customerEmail} onChange={onChange('customerEmail')} placeholder="email@example.com" />
                    </div>
                  </div>
                </div>

                {/* Property Info */}
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-5">
                  <h3 className="font-semibold text-gray-800 mb-4 flex items-center"><Landmark className="mr-2 text-indigo-600" size={18}/> {t('propertyDetails')}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="text-sm text-gray-700">{t('village')}</label>
                      <input className="mt-1 w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-indigo-500" value={form.village} onChange={onChange('village')} required placeholder="Village name" />
                    </div>
                    <div>
                      <label className="text-sm text-gray-700">{t('surveyNumber')}</label>
                      <input className="mt-1 w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-indigo-500" value={form.surveyNumber} onChange={onChange('surveyNumber')} required placeholder={t('surveyNumber')} />
                    </div>
                    <div>
                      <label className="text-sm text-gray-700">{t('area')}</label>
                      <input className="mt-1 w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-indigo-500" value={form.area} onChange={onChange('area')} required placeholder={t('area')} />
                    </div>
                  </div>
                </div>

                {/* Payment Info */}
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-5">
                  <h3 className="font-semibold text-gray-800 mb-4 flex items-center"><IndianRupee className="mr-2 text-indigo-600" size={18}/> {t('paymentDetails')}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-gray-700">{t('totalDealAmount')}</label>
                      <input type="number" min="0" className="mt-1 w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-indigo-500" value={form.dealAmount} onChange={onChange('dealAmount')} required placeholder="0" />
                    </div>
                    <div>
                      <label className="text-sm text-gray-700">{t('advanceAmount')}</label>
                      <input type="number" min="0" className="mt-1 w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-indigo-500" value={form.advanceAmount} onChange={onChange('advanceAmount')} required placeholder="0" />
                    </div>
                    <div>
                      <label className="text-sm text-gray-700">{t('remainingBalance')}</label>
                      <input disabled value={balance} className="mt-1 w-full px-4 py-3 border-2 border-gray-200 bg-gray-100 rounded-xl" />
                    </div>
                    <div>
                      <label className="text-sm text-gray-700">{t('paymentMode')}</label>
                      <select className="mt-1 w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-indigo-500" value={form.paymentMode} onChange={onChange('paymentMode')}>
                        {modes.map(m => <option key={m} value={m}>{m}</option>)}
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="text-sm text-gray-700">{t('paymentDateTime')}</label>
                      <input disabled value={paymentDateTime.toLocaleString()} className="mt-1 w-full px-4 py-3 border-2 border-gray-200 bg-gray-100 rounded-xl" />
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="flex items-center text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                    <AlertCircle className="mr-2" size={18} /> {error}
                  </div>
                )}

                <div className="flex gap-3">
                  <button disabled={submitting} type="submit" className="flex-1 py-3.5 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-60">
                    {submitting ? t('saving') : t('saveButton')}
                  </button>
                  <button type="button" onClick={() => setShowFormModal(false)} className="py-3.5 px-4 rounded-xl border border-gray-200 bg-white hover:bg-gray-50">{t('close')}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      {history.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="p-6 bg-gradient-to-r from-green-600 to-emerald-600 text-white">
            <h2 className="text-xl font-bold flex items-center">
              <FileText size={24} className="mr-3"/> {t('savedAdvanceBookings')} ({history.length})
            </h2>
            <p className="text-green-100 text-sm">{t('savedAdvanceBookingsSub')}</p>
          </div>

          <div className="p-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-gray-200 bg-gray-50">
                  <th className="px-4 py-3 text-left text-gray-700 font-semibold">{t('columns.receiptNo')}</th>
                  <th className="px-4 py-3 text-left text-gray-700 font-semibold">{t('columns.customerName')}</th>
                  <th className="px-4 py-3 text-left text-gray-700 font-semibold">{t('columns.phone')}</th>
                  <th className="px-4 py-3 text-left text-gray-700 font-semibold">{t('columns.village')}</th>
                  <th className="px-4 py-3 text-right text-gray-700 font-semibold">{t('columns.dealAmount')}</th>
                  <th className="px-4 py-3 text-right text-gray-700 font-semibold">{t('columns.advancePaid')}</th>
                  <th className="px-4 py-3 text-right text-gray-700 font-semibold">{t('columns.balance')}</th>
                  <th className="px-4 py-3 text-left text-gray-700 font-semibold">{t('columns.paymentMode')}</th>
                  <th className="px-4 py-3 text-left text-gray-700 font-semibold">{t('columns.date')}</th>
                  <th className="px-4 py-3 text-left text-gray-700 font-semibold">{t('columns.status')}</th>
                  <th className="px-4 py-3 text-center text-gray-700 font-semibold">{t('columns.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {history.map((record, idx) => (
                  <tr key={record.id} className={`border-b border-gray-200 hover:bg-gray-50 transition ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
                    <td className="px-4 py-3 font-semibold text-indigo-600">{record.transactionId}</td>
                    <td className="px-4 py-3">{record.customerName}</td>
                    <td className="px-4 py-3 text-gray-600">{record.customerPhone}</td>
                    <td className="px-4 py-3 text-gray-600">{record.village}</td>
                    <td className="px-4 py-3 text-right text-gray-700">{formatINR(record.dealAmount)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-green-700">{formatINR(record.advanceAmount)}</td>
                    <td className="px-4 py-3 text-right text-gray-700">{formatINR(record.balance)}</td>
                    <td className="px-4 py-3 text-gray-600">{record.paymentMode}</td>
                    <td className="px-4 py-3 text-gray-600 text-xs">{new Date(record.transactionDate).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-2">
                        {record.emailSent && <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-700 text-xs rounded">📧 Email</span>}
                        {record.whatsappSent && <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-700 text-xs rounded">💬 WhatsApp</span>}
                        {!record.emailSent && !record.whatsappSent && <span className="text-gray-400 text-xs">—</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          onClick={() => setSelectedRecord(record)}
                          className="inline-flex items-center px-3 py-1 bg-indigo-100 text-indigo-700 rounded hover:bg-indigo-200 transition"
                          title={t('view')}
                        >
                          <Eye size={14} className="mr-1"/> {t('view')}
                        </button>
                        {record.memoUrl && (
                          <a
                            href={record.memoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition"
                            title={t('downloadMemo')}
                          >
                            <Download size={14} />
                          </a>
                        )}
                        <button
                          onClick={() => handleDeleteRecord(record.id)}
                          className="inline-flex items-center px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 transition"
                          title={t('delete')}
                        >
                          <Trash2 size={14} />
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

      {/* Detail Modal / Drawer */}
      {selectedRecord && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6 bg-gradient-to-r from-indigo-600 to-blue-600 text-white flex items-center justify-between sticky top-0">
              <h3 className="text-xl font-bold">Full Details - {selectedRecord.transactionId}</h3>
              <button onClick={() => setSelectedRecord(null)} className="text-white hover:bg-white/20 p-2 rounded-lg">
                ✕
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Customer Section */}
              <div>
                <h4 className="font-semibold text-gray-800 mb-3 flex items-center"><User size={18} className="mr-2 text-indigo-600"/> Customer Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-xs text-gray-500">Name</div>
                    <div className="font-medium">{selectedRecord.customerName}</div>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-xs text-gray-500">Phone</div>
                    <div className="font-medium">{selectedRecord.customerPhone}</div>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg md:col-span-2">
                    <div className="text-xs text-gray-500">Email</div>
                    <div className="font-medium">{selectedRecord.customerEmail || '—'}</div>
                  </div>
                </div>
              </div>

              {/* Property Section */}
              <div>
                <h4 className="font-semibold text-gray-800 mb-3 flex items-center"><Landmark size={18} className="mr-2 text-indigo-600"/> Property Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-xs text-gray-500">Village</div>
                    <div className="font-medium">{selectedRecord.village}</div>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-xs text-gray-500">Survey Number</div>
                    <div className="font-medium">{selectedRecord.surveyNumber}</div>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-xs text-gray-500">Area</div>
                    <div className="font-medium">{selectedRecord.area}</div>
                  </div>
                </div>
              </div>

              {/* Payment Section */}
              <div>
                <h4 className="font-semibold text-gray-800 mb-3 flex items-center"><IndianRupee size={18} className="mr-2 text-indigo-600"/> Payment Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <div className="text-xs text-gray-600">Deal Amount</div>
                    <div className="font-bold text-blue-700">{formatINR(selectedRecord.dealAmount)}</div>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <div className="text-xs text-gray-600">Advance Paid</div>
                    <div className="font-bold text-green-700">{formatINR(selectedRecord.advanceAmount)}</div>
                  </div>
                  <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                    <div className="text-xs text-gray-600">Balance Due</div>
                    <div className="font-bold text-orange-700">{formatINR(selectedRecord.balance)}</div>
                  </div>
                </div>
              </div>

              {/* Transaction Details */}
              <div>
                <h4 className="font-semibold text-gray-800 mb-3 flex items-center"><Calendar size={18} className="mr-2 text-indigo-600"/> Transaction Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-xs text-gray-500">Payment Mode</div>
                    <div className="font-medium">{selectedRecord.paymentMode}</div>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-xs text-gray-500">Date & Time</div>
                    <div className="font-medium">{new Date(selectedRecord.transactionDate).toLocaleString()}</div>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-xs text-gray-500">Receipt No.</div>
                    <div className="font-mono font-semibold text-indigo-600">{selectedRecord.transactionId}</div>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-xs text-gray-500">Saved At</div>
                    <div className="font-medium text-sm">{new Date(selectedRecord.savedAt).toLocaleString()}</div>
                  </div>
                </div>
              </div>

              {/* Delivery Status */}
              <div>
                <h4 className="font-semibold text-gray-800 mb-3 flex items-center"><Mail size={18} className="mr-2 text-indigo-600"/> Message Delivery</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className={`p-4 rounded-lg border-2 flex items-center ${selectedRecord.emailSent ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
                    <Mail size={20} className={`mr-3 ${selectedRecord.emailSent ? 'text-green-600' : 'text-gray-400'}`} />
                    <div>
                      <div className="text-xs text-gray-600">Email Notification</div>
                      <div className={`font-semibold ${selectedRecord.emailSent ? 'text-green-700' : 'text-gray-600'}`}>{selectedRecord.emailSent ? '✓ Sent' : '✗ Not sent'}</div>
                    </div>
                  </div>
                  <div className={`p-4 rounded-lg border-2 flex items-center ${selectedRecord.whatsappSent ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
                    <Phone size={20} className={`mr-3 ${selectedRecord.whatsappSent ? 'text-green-600' : 'text-gray-400'}`} />
                    <div>
                      <div className="text-xs text-gray-600">WhatsApp Message</div>
                      <div className={`font-semibold ${selectedRecord.whatsappSent ? 'text-green-700' : 'text-gray-600'}`}>{selectedRecord.whatsappSent ? '✓ Sent' : '✗ Not sent'}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                {selectedRecord.memoUrl && (
                  <a
                    href={selectedRecord.memoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 inline-flex items-center justify-center px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                  >
                    <Download size={18} className="mr-2"/> Download Memo PDF
                  </a>
                )}
                <button
                  onClick={() => setSelectedRecord(null)}
                  className="flex-1 inline-flex items-center justify-center px-4 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
                >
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

export default AdvanceBookingMemo;
