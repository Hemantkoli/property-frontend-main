import React, { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';

const InvoiceHeader = ({ invoice, showSignature = true }) => {
  const { companySettings } = useTheme();
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    // Fetch latest company settings if not already loaded
    if (companySettings && Object.keys(companySettings).length > 0) {
      setSettings(companySettings);
    } else {
      fetchSettings();
    }
  }, [companySettings]);

  const fetchSettings = async () => {
    try {
      const response = await fetch('https://property-backend-new.onrender.com/api/settings', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setSettings(data);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  if (!settings) {
    return <div>Loading...</div>;
  }

  const { companyName, companyAddress, companyPhone, companyEmail, companyWebsite, logoBase64, signatureBase64, gstNumber, bankAccount } = settings;

  const formatAddress = (address) => {
    if (!address) return '';
    const parts = [
      address.street,
      address.city,
      address.state,
      address.pinCode,
      address.country
    ].filter(Boolean);
    return parts.join(', ');
  };

  return (
    <div className="w-full print:w-full">
      {/* Header */}
      <div className="flex items-start justify-between mb-8 pb-4 border-b-2 border-gray-300">
        {/* Logo Section */}
        <div className="flex-1">
          {logoBase64 && (
            <img
              src={logoBase64}
              alt={companyName}
              className="max-w-xs h-auto"
              style={{ maxWidth: '150px', maxHeight: '100px' }}
            />
          )}
        </div>

        {/* Company Info Section */}
        <div className="flex-1 text-center">
          <h1 className="text-3xl font-bold text-gray-900">{companyName || 'Company Name'}</h1>
          <p className="text-gray-600 text-sm mt-1">Invoice</p>
        </div>

        {/* Signature Section */}
        {showSignature && signatureBase64 && (
          <div className="flex-1 text-right">
            <img
              src={signatureBase64}
              alt="Company Signature"
              className="ml-auto"
              style={{ maxWidth: '100px', maxHeight: '60px' }}
            />
            <p className="text-xs text-gray-600 mt-2">Authorized Signature</p>
          </div>
        )}
      </div>

      {/* Company Details */}
      <div className="grid grid-cols-3 gap-8 mb-8 text-sm">
        {/* Column 1: Company Address */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-2">Company Address</h3>
          <p className="text-gray-700 leading-relaxed">{formatAddress(companyAddress)}</p>
        </div>

        {/* Column 2: Contact Information */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-2">Contact Information</h3>
          {companyPhone && (
            <p className="text-gray-700">
              <span className="font-medium">Phone:</span> {companyPhone}
            </p>
          )}
          {companyEmail && (
            <p className="text-gray-700">
              <span className="font-medium">Email:</span> {companyEmail}
            </p>
          )}
          {companyWebsite && (
            <p className="text-gray-700">
              <span className="font-medium">Website:</span> {companyWebsite}
            </p>
          )}
        </div>

        {/* Column 3: Tax & Banking Details */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-2">Tax & Banking</h3>
          {gstNumber && (
            <p className="text-gray-700">
              <span className="font-medium">GST No:</span> {gstNumber}
            </p>
          )}
          {bankAccount?.bankName && (
            <>
              <p className="text-gray-700 mt-2">
                <span className="font-medium">Bank:</span> {bankAccount.bankName}
              </p>
              {bankAccount?.accountNumber && (
                <p className="text-gray-700 text-xs">
                  A/C: {bankAccount.accountNumber}
                </p>
              )}
              {bankAccount?.ifscCode && (
                <p className="text-gray-700 text-xs">
                  IFSC: {bankAccount.ifscCode}
                </p>
              )}
            </>
          )}
        </div>
      </div>

      {/* Invoice Details */}
      <div className="grid grid-cols-4 gap-4 mb-8 text-sm">
        <div className="bg-gray-50 p-3 rounded-lg">
          <p className="text-gray-600 font-medium">Invoice No.</p>
          <p className="text-gray-900 font-semibold">{invoice?.invoiceNumber || 'N/A'}</p>
        </div>
        <div className="bg-gray-50 p-3 rounded-lg">
          <p className="text-gray-600 font-medium">Date</p>
          <p className="text-gray-900 font-semibold">
            {invoice?.date ? new Date(invoice.date).toLocaleDateString() : new Date().toLocaleDateString()}
          </p>
        </div>
        <div className="bg-gray-50 p-3 rounded-lg">
          <p className="text-gray-600 font-medium">Due Date</p>
          <p className="text-gray-900 font-semibold">
            {invoice?.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : 'N/A'}
          </p>
        </div>
        <div className="bg-gray-50 p-3 rounded-lg">
          <p className="text-gray-600 font-medium">Status</p>
          <p className={`font-semibold ${invoice?.status === 'paid' ? 'text-green-600' : 'text-orange-600'}`}>
            {invoice?.status?.toUpperCase() || 'PENDING'}
          </p>
        </div>
      </div>

      {/* Bill To Section */}
      {invoice?.billTo && (
        <div className="grid grid-cols-2 gap-8 mb-8 text-sm">
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Bill To</h3>
            <p className="text-gray-700 font-medium">{invoice.billTo.name}</p>
            <p className="text-gray-700">{invoice.billTo.address}</p>
            {invoice.billTo.phone && <p className="text-gray-700">Phone: {invoice.billTo.phone}</p>}
            {invoice.billTo.email && <p className="text-gray-700">Email: {invoice.billTo.email}</p>}
          </div>
          {invoice?.shipTo && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Ship To</h3>
              <p className="text-gray-700 font-medium">{invoice.shipTo.name}</p>
              <p className="text-gray-700">{invoice.shipTo.address}</p>
              {invoice.shipTo.phone && <p className="text-gray-700">Phone: {invoice.shipTo.phone}</p>}
            </div>
          )}
        </div>
      )}

      {/* Payment Terms */}
      {invoice?.paymentTerms && (
        <div className="bg-blue-50 p-4 rounded-lg mb-8 text-sm border border-blue-200">
          <p className="text-gray-900 font-semibold mb-1">Payment Terms</p>
          <p className="text-gray-700">{invoice.paymentTerms}</p>
        </div>
      )}

      <hr className="my-8" />
    </div>
  );
};

export default InvoiceHeader;
