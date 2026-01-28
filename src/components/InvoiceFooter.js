import React, { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';

const InvoiceFooter = ({ invoice }) => {
  const { companySettings } = useTheme();
  const [settings, setSettings] = useState(null);

  useEffect(() => {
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
    return null;
  }

  const { invoiceSettings = {}, signatureBase64 } = settings;
  const { invoiceFooterText = 'Thank you for your business!' } = invoiceSettings;

  return (
    <div className="w-full print:w-full mt-8 pt-8 border-t-2 border-gray-300">
      {/* Summary Section */}
      {invoice?.summary && (
        <div className="mb-8 flex justify-end">
          <div className="w-full max-w-sm">
            {/* Subtotal */}
            {invoice.summary.subtotal !== undefined && (
              <div className="flex justify-between py-2 border-b border-gray-200">
                <span className="text-gray-700">Subtotal:</span>
                <span className="text-gray-900 font-medium">₹{invoice.summary.subtotal.toFixed(2)}</span>
              </div>
            )}

            {/* Tax/GST */}
            {invoice.summary.tax !== undefined && invoice.summary.tax > 0 && (
              <div className="flex justify-between py-2 border-b border-gray-200">
                <span className="text-gray-700">GST ({invoice.summary.gstRate || 18}%):</span>
                <span className="text-gray-900 font-medium">₹{invoice.summary.tax.toFixed(2)}</span>
              </div>
            )}

            {/* Discount */}
            {invoice.summary.discount !== undefined && invoice.summary.discount > 0 && (
              <div className="flex justify-between py-2 border-b border-gray-200">
                <span className="text-gray-700">Discount:</span>
                <span className="text-gray-900 font-medium">-₹{invoice.summary.discount.toFixed(2)}</span>
              </div>
            )}

            {/* Total */}
            {invoice.summary.total !== undefined && (
              <div className="flex justify-between py-3 mt-2 bg-gray-100 px-4 rounded-lg">
                <span className="text-gray-900 font-bold text-lg">Total:</span>
                <span className="text-gray-900 font-bold text-lg">₹{invoice.summary.total.toFixed(2)}</span>
              </div>
            )}

            {/* Amount Paid */}
            {invoice.summary.amountPaid !== undefined && invoice.summary.amountPaid > 0 && (
              <div className="flex justify-between py-2 mt-2">
                <span className="text-gray-700">Amount Paid:</span>
                <span className="text-green-600 font-medium">₹{invoice.summary.amountPaid.toFixed(2)}</span>
              </div>
            )}

            {/* Balance Due */}
            {invoice.summary.balanceDue !== undefined && invoice.summary.balanceDue > 0 && (
              <div className="flex justify-between py-2 bg-red-50 px-4 rounded-lg mt-2 border border-red-200">
                <span className="text-red-800 font-semibold">Balance Due:</span>
                <span className="text-red-800 font-bold">₹{invoice.summary.balanceDue.toFixed(2)}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer Message */}
      <div className="text-center mb-6">
        <p className="text-gray-700 text-sm italic">{invoiceFooterText}</p>
      </div>

      {/* Signature Section */}
      <div className="grid grid-cols-3 gap-8 mt-12 mb-4">
        {/* Prepared By */}
        <div>
          <div className="border-t-2 border-gray-400 pt-2">
            <p className="text-center text-gray-700 text-sm font-medium">Prepared By</p>
            {signatureBase64 && (
              <div className="flex justify-center my-2">
                <img
                  src={signatureBase64}
                  alt="Signature"
                  style={{ maxWidth: '80px', maxHeight: '40px' }}
                />
              </div>
            )}
            <p className="text-center text-gray-600 text-xs">{invoice?.preparedBy || 'Authorized'}</p>
          </div>
        </div>

        {/* Verified By */}
        <div>
          <div className="border-t-2 border-gray-400 pt-2">
            <p className="text-center text-gray-700 text-sm font-medium">Verified By</p>
            <div className="h-12 my-2"></div>
            <p className="text-center text-gray-600 text-xs">{invoice?.verifiedBy || ''}</p>
          </div>
        </div>

        {/* Approved By */}
        <div>
          <div className="border-t-2 border-gray-400 pt-2">
            <p className="text-center text-gray-700 text-sm font-medium">Approved By</p>
            <div className="h-12 my-2"></div>
            <p className="text-center text-gray-600 text-xs">{invoice?.approvedBy || ''}</p>
          </div>
        </div>
      </div>

      {/* Notes/Terms */}
      {(invoice?.notes || invoice?.terms) && (
        <div className="mt-8 pt-4 border-t border-gray-300">
          {invoice.notes && (
            <div className="mb-4">
              <p className="text-gray-900 font-semibold text-sm mb-1">Notes:</p>
              <p className="text-gray-700 text-xs leading-relaxed">{invoice.notes}</p>
            </div>
          )}
          {invoice.terms && (
            <div>
              <p className="text-gray-900 font-semibold text-sm mb-1">Terms & Conditions:</p>
              <p className="text-gray-700 text-xs leading-relaxed">{invoice.terms}</p>
            </div>
          )}
        </div>
      )}

      {/* Confidentiality Notice */}
      <div className="mt-6 pt-4 border-t border-gray-300">
        <p className="text-center text-gray-500 text-xs">
          This is a computer-generated invoice. No signature required.<br />
          For inquiries, please contact {settings?.companyEmail || 'support@company.com'}
        </p>
      </div>
    </div>
  );
};

export default InvoiceFooter;
