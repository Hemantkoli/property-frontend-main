import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

// Render an HTML string into a hidden container, convert to canvas, then generate PDF
export const generatePDFfromHTML = async (htmlString, fileName = 'document.pdf') => {
  try {
    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.left = '-10000px';
    container.style.top = '0';
    container.style.width = '800px';
    container.innerHTML = htmlString;
    document.body.appendChild(container);

    const canvas = await html2canvas(container, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      logging: false
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.95);
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);

    pdf.save(fileName);

    document.body.removeChild(container);
    console.log(`✅ PDF generated: ${fileName}`);
  } catch (error) {
    console.error(' Error generating PDF:', error);
    throw error;
  }
};
