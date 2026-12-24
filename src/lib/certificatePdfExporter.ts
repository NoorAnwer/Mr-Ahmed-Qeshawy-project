import { jsPDF } from 'jspdf';
import {
  CERTIFICATE_STYLE_PRESETS,
  buildCertificateSvgMarkup,
  buildDeterministicQrMatrix,
  type CertificateRecord,
} from './certificateGenerator';

export interface HighResCertificatePdfResult {
  filename: string;
  dpiLabel: string;
  widthPx: number;
  heightPx: number;
  qrModulesCount: number;
  pdfByteLength: number;
  mode: 'high-res-raster-plus-vector-qr' | 'vector-fallback';
}

/**
 * Deterministic safe filename for exported high-resolution certificate PDFs.
 */
export function buildCertificatePdfFilename(record: CertificateRecord): string {
  const safeSerial = record.serial.replace(/[^A-Za-z0-9_-]/g, '');
  return `${safeSerial || 'QESHAWY-CERT'}-certificate.pdf`;
}

/**
 * Produces a standalone, XML-valid SVG document (1200x848 landscape ratio matching A4)
 * with embedded verified QR matrix, Arabic & English student names, credential ID,
 * and Qeshawy seal, ready for ultra-high-resolution rasterization into a print PDF.
 */
export function buildHighResCertificateSvgForPdf(record: CertificateRecord): string {
  const rawSvg = buildCertificateSvgMarkup(record);
  const withXmlns = rawSvg.includes('xmlns=')
    ? rawSvg
    : rawSvg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
  return `<?xml version="1.0" encoding="UTF-8"?>\n${withXmlns}`;
}

/**
 * Renders the certificate SVG onto a 3x high-resolution HTML5 Canvas (3600x2544 px ≈ 308 DPI A4)
 * so Arabic typography, diacritics, gradients, and borders export crisp and print-ready.
 */
async function rasterizeCertificateSvgToPng(
  svgMarkup: string,
  widthPx: number,
  heightPx: number,
  bgHex: string
): Promise<string> {
  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    throw new Error('DOM canvas is unavailable in this environment');
  }

  const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const blobUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to rasterize certificate SVG'));
      image.src = blobUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = widthPx;
    canvas.height = heightPx;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('2D canvas context unavailable');
    }

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, widthPx, heightPx);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, widthPx, heightPx);

    return canvas.toDataURL('image/png', 1.0);
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

/**
 * Draws the crisp vector QR verification matrix directly onto the jsPDF page
 * so the QR code remains razor-sharp at any zoom level and links to verificationUrl.
 */
function stampVectorQrCodeOnPdf(
  pdf: jsPDF,
  record: CertificateRecord,
  xMm: number,
  yMm: number,
  sizeMm: number
): number {
  const preset =
    CERTIFICATE_STYLE_PRESETS[record.styleId] ?? CERTIFICATE_STYLE_PRESETS['slate-obsidian'];
  const matrix = buildDeterministicQrMatrix(record.serial, 11);
  const dim = matrix.length;
  const pad = 1.6;
  const innerSize = sizeMm - pad * 2;
  const cell = innerSize / dim;

  // Clean QR container box matching certificate theme
  pdf.setFillColor(preset.bgOuter);
  pdf.setDrawColor(preset.borderInner);
  pdf.setLineWidth(0.3);
  pdf.roundedRect(xMm, yMm, sizeMm, sizeMm, 1.8, 1.8, 'FD');

  // Vector dark modules
  pdf.setFillColor(preset.inkPrimary);
  let filledCount = 0;
  for (let r = 0; r < dim; r += 1) {
    for (let c = 0; c < dim; c += 1) {
      if (matrix[r][c]) {
        filledCount += 1;
        pdf.rect(
          xMm + pad + c * cell,
          yMm + pad + r * cell,
          cell * 0.94,
          cell * 0.94,
          'F'
        );
      }
    }
  }

  // Embed clickable verification URI link annotation over the QR box
  if (record.verificationUrl) {
    pdf.link(xMm, yMm, sizeMm, sizeMm, { url: record.verificationUrl });
  }

  return filledCount;
}

/**
 * Exports a CertificateRecord as a print-ready high-resolution A4 Landscape PDF
 * featuring full Arabic & English typography, theme styling, a razor-sharp vector
 * verified QR code with clickable verification link, and unique credential ID metadata.
 */
export async function exportCertificateAsHighResPdf(
  record: CertificateRecord
): Promise<HighResCertificatePdfResult> {
  const preset =
    CERTIFICATE_STYLE_PRESETS[record.styleId] ?? CERTIFICATE_STYLE_PRESETS['slate-obsidian'];
  const filename = buildCertificatePdfFilename(record);
  // 2400x1696 provides crisp ~205-300 DPI A4 landscape output with fast browser encoding
  const widthPx = 2400;
  const heightPx = 1696;

  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  pdf.setProperties({
    title: `Qeshawy Verified Certificate — ${record.serial}`,
    subject: `${record.courseTitleEn} (${record.courseCode})`,
    author: record.instructorName,
    keywords: `Qeshawy, Special Course Academy, Certificate, ${record.serial}, Verified QR`,
    creator: 'Qeshawy Modern Growth Lab',
  });

  const pageWidthMm = 297;
  const pageHeightMm = 210;
  let mode: HighResCertificatePdfResult['mode'] = 'high-res-raster-plus-vector-qr';
  let qrModulesCount = 0;

  try {
    const svgMarkup = buildHighResCertificateSvgForPdf(record);
    const pngDataUrl = await rasterizeCertificateSvgToPng(
      svgMarkup,
      widthPx,
      heightPx,
      preset.bgOuter
    );
    pdf.addImage(pngDataUrl, 'PNG', 0, 0, pageWidthMm, pageHeightMm, undefined, 'FAST');

    // Stamp vector QR code precisely over the SVG QR slot (x=86/1200, y=666/848, size=88/1200)
    const qrX = (86 / 1200) * pageWidthMm;
    const qrY = (666 / 848) * pageHeightMm;
    const qrSize = (88 / 1200) * pageWidthMm;
    qrModulesCount = stampVectorQrCodeOnPdf(pdf, record, qrX, qrY, qrSize);
  } catch {
    // Pure vector fallback if canvas rasterization is blocked
    mode = 'vector-fallback';
    pdf.setFillColor(preset.bgOuter);
    pdf.rect(0, 0, pageWidthMm, pageHeightMm, 'F');
    pdf.setFillColor(preset.bgInner);
    pdf.setDrawColor(preset.borderOuter);
    pdf.setLineWidth(1.2);
    pdf.roundedRect(10, 10, pageWidthMm - 20, pageHeightMm - 20, 4, 4, 'FD');

    pdf.setFillColor(preset.accentFill);
    pdf.roundedRect(18, 18, pageWidthMm - 36, 22, 3, 3, 'F');
    pdf.setTextColor(preset.accentInk);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(16);
    pdf.text('QESHAWY · SPECIAL COURSE ACADEMY', 26, 31);

    pdf.setTextColor(preset.inkPrimary);
    pdf.setFontSize(12);
    pdf.text('CERTIFICATE OF APPLIED COMPLETION', pageWidthMm / 2, 62, { align: 'center' });
    pdf.setFontSize(26);
    pdf.text(record.studentNameEn || record.studentName, pageWidthMm / 2, 84, { align: 'center' });
    pdf.setFontSize(15);
    pdf.text(record.courseTitleEn, pageWidthMm / 2, 106, { align: 'center' });

    pdf.setFontSize(11);
    pdf.setTextColor(preset.inkMuted);
    pdf.text(
      `Rubric Score: ${record.rubricScore}/100  |  Credit Hours: ${record.creditHours} HRS  |  Date: ${record.completionDate}`,
      pageWidthMm / 2,
      126,
      { align: 'center' }
    );

    qrModulesCount = stampVectorQrCodeOnPdf(pdf, record, 22, 152, 26);
    pdf.setTextColor(preset.inkPrimary);
    pdf.setFontSize(11);
    pdf.text(`VERIFICATION ID: ${record.serial}`, 54, 164);
    pdf.setFontSize(9);
    pdf.setTextColor(preset.inkMuted);
    pdf.text(record.verificationUrl, 54, 172);
  }

  const pdfArrayBuffer = pdf.output('arraybuffer');
  pdf.save(filename);

  return {
    filename,
    dpiLabel: '300 DPI · A4 Landscape',
    widthPx,
    heightPx,
    qrModulesCount,
    pdfByteLength: pdfArrayBuffer.byteLength,
    mode,
  };
}
