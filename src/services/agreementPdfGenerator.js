import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const formatINR = (val) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(val || 0);

export const generateAgreementPDF = async (formData) => {
  // Create a temporary container for rendering HTML
  const container = document.createElement('div');
  container.style.position = 'absolute';
  container.style.left = '-9999px';
  container.style.width = '800px';
  container.style.padding = '40px';
  container.style.backgroundColor = '#ffffff';
  container.style.fontFamily = 'Arial, sans-serif';
  container.style.fontSize = '12px';
  container.style.lineHeight = '1.6';
  
  const htmlContent = `
    <div style="text-align: center; margin-bottom: 30px;">
      <h1 style="font-size: 24px; margin: 0 0 5px 0; color: #1a1a1a;">ADVANCE AGREEMENT MEMO</h1>
      <p style="margin: 0; color: #666; font-size: 11px;">Esarat / Token Agreement Document</p>
    </div>

    <div style="margin-bottom: 20px;">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #ddd;">
            <strong>Agreement Date:</strong> ${new Date().toLocaleDateString('en-IN')}
          </td>
          <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">
            <strong>Ref. No:</strong> AGR-${Date.now()}
          </td>
        </tr>
      </table>
    </div>

    <hr style="border: none; border-top: 2px solid #333; margin: 25px 0;">

    <div style="margin-bottom: 20px;">
      <h3 style="margin: 0 0 10px 0; font-size: 13px; text-decoration: underline;">DEVELOPER / BUYER DETAILS</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; width: 30%; background-color: #f5f5f5;"><strong>Name:</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${formData.developerName || '________________________'}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f5f5f5;"><strong>Phone:</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${formData.developerPhone || '________________________'}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f5f5f5;"><strong>Email:</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${formData.developerEmail || '________________________'}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f5f5f5;"><strong>Company:</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${formData.developerCompany || '________________________'}</td>
        </tr>
      </table>
    </div>

    <div style="margin-bottom: 20px;">
      <h3 style="margin: 0 0 10px 0; font-size: 13px; text-decoration: underline;">LAND OWNER / SELLER DETAILS</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; width: 30%; background-color: #f5f5f5;"><strong>Name:</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${formData.receiverName || '________________________'}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f5f5f5;"><strong>Type:</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${formData.receiverType || 'Land Owner'}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f5f5f5;"><strong>Phone:</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${formData.receiverPhone || '________________________'}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f5f5f5;"><strong>Email:</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${formData.receiverEmail || '________________________'}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f5f5f5;"><strong>Address:</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${formData.receiverAddress || '________________________'}</td>
        </tr>
      </table>
    </div>

    <div style="margin-bottom: 20px;">
      <h3 style="margin: 0 0 10px 0; font-size: 13px; text-decoration: underline;">PROPERTY DETAILS</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; width: 30%; background-color: #f5f5f5;"><strong>Village:</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${formData.village || '________________________'}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f5f5f5;"><strong>Survey No:</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${formData.surveyNo || '________________________'}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f5f5f5;"><strong>Area:</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${formData.area || '________________________'}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f5f5f5;"><strong>Location:</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${formData.location || '________________________'}</td>
        </tr>
      </table>
    </div>

    <div style="margin-bottom: 20px;">
      <h3 style="margin: 0 0 10px 0; font-size: 13px; text-decoration: underline;">FINANCIAL DETAILS</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 10px; border: 1px solid #ddd; width: 40%; background-color: #f5f5f5;"><strong>Total Deal Amount:</strong></td>
          <td style="padding: 10px; border: 1px solid #ddd; text-align: right; font-weight: bold;">${formatINR(parseFloat(formData.finalDecidedAmount) || 0)}</td>
        </tr>
        <tr>
          <td style="padding: 10px; border: 1px solid #ddd; background-color: #e8f5e9;"><strong>Advance Paid (Esarat):</strong></td>
          <td style="padding: 10px; border: 1px solid #ddd; text-align: right; font-weight: bold; color: #2e7d32;">${formatINR(parseFloat(formData.advanceGivenAmount) || 0)}</td>
        </tr>
        <tr>
          <td style="padding: 10px; border: 1px solid #ddd; background-color: #fff3e0;"><strong>Pending Balance:</strong></td>
          <td style="padding: 10px; border: 1px solid #ddd; text-align: right; font-weight: bold; color: #e65100;">${formatINR((parseFloat(formData.finalDecidedAmount) || 0) - (parseFloat(formData.advanceGivenAmount) || 0))}</td>
        </tr>
      </table>
    </div>

    <div style="margin-bottom: 20px;">
      <h3 style="margin: 0 0 10px 0; font-size: 13px; text-decoration: underline;">PAYMENT INFORMATION</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; width: 30%; background-color: #f5f5f5;"><strong>Payment Mode:</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${formData.paymentMode || 'Cash'}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f5f5f5;"><strong>Advance Type:</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${formData.advanceType || 'Adjustable'}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f5f5f5;"><strong>Payment Date:</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${formData.date || new Date().toLocaleDateString('en-IN')}</td>
        </tr>
      </table>
    </div>

    <div style="margin-bottom: 20px;">
      <h3 style="margin: 0 0 10px 0; font-size: 13px; text-decoration: underline;">TERMS & CONDITIONS</h3>
      <ol style="margin: 0; padding-left: 20px; font-size: 11px; line-height: 1.8;">
        <li><strong>Refund Policy:</strong> The advance amount is ${formData.advanceType === 'Refundable' ? 'refundable' : formData.advanceType === 'Non-Refundable' ? 'non-refundable' : 'adjustable against'} the final sale price. ${formData.advanceType === 'Refundable' ? 'In case of deal failure, advance will be refunded within 30 days.' : ''}</li>
        <li><strong>Validity Period:</strong> This agreement is valid for ${formData.validityPeriod || 30} days from the date mentioned above.</li>
        <li><strong>Property Inspection Rights:</strong> ${formData.propertyInspectionRights ? 'The buyer has the right to inspect the property during the validity period.' : 'Property inspection is not permitted.'}</li>
        <li><strong>Document Verification:</strong> ${formData.documentVerificationRights ? 'The buyer has the right to verify all property documents.' : 'Document verification is not permitted.'}</li>
        <li><strong>Negotiation Rights:</strong> ${formData.negotiationAllowed ? 'The parties may negotiate the final terms during this period.' : 'Terms are fixed and non-negotiable.'}</li>
        <li><strong>Legal Compliance:</strong> Both parties agree to comply with all applicable laws and regulations.</li>
        <li><strong>Dispute Resolution:</strong> Any disputes shall be resolved through mutual discussion or legal intervention.</li>
      </ol>
    </div>

    <hr style="border: none; border-top: 2px solid #333; margin: 25px 0;">

    <div style="margin-top: 30px;">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="width: 50%; padding: 20px 10px; text-align: center; border-top: 1px solid #333;">
            <div style="margin-bottom: 10px;"><strong>Developer / Buyer Signature</strong></div>
            <div style="height: 50px; margin: 10px 0;">_____________________</div>
            <div style="font-size: 11px;">${formData.developerName || 'Name'}</div>
            <div style="font-size: 10px; color: #666;">Date: _______________</div>
          </td>
          <td style="width: 50%; padding: 20px 10px; text-align: center; border-left: 1px solid #ddd; border-top: 1px solid #333;">
            <div style="margin-bottom: 10px;"><strong>Land Owner / Seller Signature</strong></div>
            <div style="height: 50px; margin: 10px 0;">_____________________</div>
            <div style="font-size: 11px;">${formData.receiverName || 'Name'}</div>
            <div style="font-size: 10px; color: #666;">Date: _______________</div>
          </td>
        </tr>
      </table>
    </div>

    <div style="margin-top: 30px; padding: 15px; border: 1px solid #ddd; background-color: #f9f9f9; text-align: center;">
      <strong style="font-size: 11px;">Company Seal / Stamp (Optional)</strong>
      <div style="height: 60px; margin-top: 10px; border: 1px dashed #ccc; display: flex; align-items: center; justify-content: center; color: #999;">
        [Seal/Stamp Here]
      </div>
    </div>
  `;

  container.innerHTML = htmlContent;
  document.body.appendChild(container);

  try {
    // Convert HTML to canvas
    const canvas = await html2canvas(container, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff'
    });

    // Create PDF from canvas
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const imgData = canvas.toDataURL('image/png');
    const imgWidth = 210; // A4 width in mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);

    // Handle multiple pages if content is longer than one page
    let heightLeft = imgHeight - 297; // A4 height in mm
    let position = 0;

    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= 297;
    }

    // Generate filename with timestamp
    const fileName = `Agreement_${formData.receiverName || 'Document'}_${new Date().getTime()}.pdf`;
    
    // Download PDF
    pdf.save(fileName);

    return { success: true, fileName };
  } catch (error) {
    console.error('Error generating PDF:', error);
    return { success: false, error: error.message };
  } finally {
    // Clean up
    document.body.removeChild(container);
  }
};
