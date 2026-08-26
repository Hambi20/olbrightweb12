import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import fs from 'fs';
import path from 'path';

/**
 * Converts a URL (Cloudinary / http / data URI) or local file path into a Base64 data URL string.
 */
export async function imageToBase64(urlOrPath?: string | null): Promise<string | null> {
  if (!urlOrPath) return null;
  if (urlOrPath.startsWith('data:image')) return urlOrPath;

  try {
    if (urlOrPath.startsWith('http://') || urlOrPath.startsWith('https://')) {
      const resp = await fetch(urlOrPath);
      if (!resp.ok) return null;
      const arrayBuffer = await resp.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const contentType = resp.headers.get('content-type') || 'image/png';
      return `data:${contentType};base64,${buffer.toString('base64')}`;
    }

    if (fs.existsSync(urlOrPath)) {
      const buffer = fs.readFileSync(urlOrPath);
      const ext = path.extname(urlOrPath).toLowerCase();
      const mime = ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : 'image/png';
      return `data:${mime};base64,${buffer.toString('base64')}`;
    }
  } catch (err) {
    console.error('Error converting image to base64 for PDF generation:', err);
  }

  return null;
}

/**
 * Generates a two-page CR80 landscape printable PDF (Front & Back) for the Student ID.
 */
export async function generateStudentIdPdfBuffer(
  student: any,
  programName: string,
  campusName: string,
  settings: any,
  verificationUrl: string
): Promise<Buffer> {
  // CR80 ID Card dimensions: 85.6 mm x 54 mm
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [85.6, 54]
  });

  const regYear = student.createdAt ? new Date(student.createdAt).getFullYear() : 2026;
  const validityYears = settings?.idValidityYears || 2;
  const expiryYear = regYear + validityYears;

  // Load images
  const photoBase64 = await imageToBase64(student.studentPhotoUrl || student.documents?.photoUrl);
  const logoBase64 = await imageToBase64(settings?.officialLogoUrl);
  const stampBase64 = await imageToBase64(settings?.officialStampUrl);
  const regSigBase64 = await imageToBase64(settings?.registrarSignatureUrl);
  const authSigBase64 = await imageToBase64(settings?.authorizedSignatureUrl);

  // Generate QR Code data URL
  let qrBase64: string | null = null;
  try {
    qrBase64 = await QRCode.toDataURL(verificationUrl, {
      margin: 1,
      width: 200,
      color: { dark: '#002244', light: '#FFFFFF' }
    });
  } catch (err) {
    console.error('Failed to generate QR code for PDF:', err);
  }

  // ================= PAGE 1: FRONT =================
  // Header navy background
  doc.setFillColor(0, 34, 68); // #002244
  doc.rect(0, 0, 85.6, 12, 'F');

  // Gold accent bar
  doc.setFillColor(197, 155, 39); // #C59B27
  doc.rect(0, 12, 85.6, 0.8, 'F');

  // Logo
  if (logoBase64) {
    try {
      doc.addImage(logoBase64, 'PNG', 2.5, 1.5, 9, 9);
    } catch (e) {
      // Fallback if format mismatch
    }
  }

  // Header Text
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(255, 255, 255);
  doc.text((settings?.collegeName || 'OL-BRIGHT INTERNATIONAL COLLEGE').toUpperCase(), 13, 5.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(4);
  doc.setTextColor(197, 155, 39);
  doc.text('EXCELLENCE IN HIGHER EDUCATION', 13, 8.5);

  // ID Badge top right
  doc.setFillColor(197, 155, 39);
  doc.roundedRect(68, 3, 15, 6, 1, 1, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(4.5);
  doc.setTextColor(0, 34, 68);
  doc.text('STUDENT ID', 70.5, 7);

  // Student Photo
  doc.setDrawColor(197, 155, 39);
  doc.setLineWidth(0.4);
  doc.rect(3.5, 15.5, 21, 26, 'D');

  if (photoBase64) {
    try {
      doc.addImage(photoBase64, 'JPEG', 3.7, 15.7, 20.6, 25.6);
    } catch (e) {
      // Fallback
      doc.setFillColor(230, 230, 230);
      doc.rect(3.7, 15.7, 20.6, 25.6, 'F');
      doc.setFontSize(5);
      doc.setTextColor(100, 100, 100);
      doc.text('PHOTO', 8, 28);
    }
  } else {
    doc.setFillColor(240, 240, 240);
    doc.rect(3.7, 15.7, 20.6, 25.6, 'F');
    doc.setFontSize(5);
    doc.setTextColor(120, 120, 120);
    doc.text('NO PHOTO', 6.5, 28);
  }

  // Student Info Details
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(3.8);
  doc.setTextColor(197, 155, 39);
  doc.text('STUDENT NAME', 27, 17.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(0, 34, 68);
  const displayName = (student.fullName || '').toUpperCase();
  doc.text(displayName.length > 24 ? displayName.substring(0, 24) + '...' : displayName, 27, 21);

  // ID & Shift
  doc.setFontSize(3.8);
  doc.setTextColor(120, 120, 120);
  doc.text('STUDENT ID', 27, 25);
  doc.setFont('courier', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(0, 34, 68);
  doc.text(student.studentId || student.applicationNumber || '', 27, 28.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(3.8);
  doc.setTextColor(120, 120, 120);
  doc.text('SHIFT', 60, 25);
  doc.setFontSize(6.5);
  doc.setTextColor(0, 102, 204);
  doc.text((student.shift || 'REGULAR').toUpperCase(), 60, 28.5);

  // Program & Level
  doc.setFontSize(3.8);
  doc.setTextColor(120, 120, 120);
  doc.text('PROGRAM & STUDY LEVEL', 27, 32.5);
  doc.setFontSize(6);
  doc.setTextColor(30, 30, 30);
  const programStr = `${programName} (${student.studyLevel || 'DEGREE'})`.toUpperCase();
  doc.text(programStr.length > 34 ? programStr.substring(0, 34) + '...' : programStr, 27, 36);

  // Academic Year
  doc.setFontSize(3.8);
  doc.setTextColor(120, 120, 120);
  doc.text('ACADEMIC YEAR', 27, 40);
  doc.setFontSize(6);
  doc.setTextColor(30, 30, 30);
  doc.text(`${regYear}/${regYear + 1}`, 27, 43.5);

  // Footer Navy Strip
  doc.setFillColor(0, 34, 68);
  doc.rect(0, 47, 85.6, 7, 'F');
  doc.setFontSize(4.5);
  doc.setTextColor(255, 255, 255);
  doc.text(`CAMPUS: ${campusName.toUpperCase()}`, 3.5, 51.5);
  doc.setTextColor(197, 155, 39);
  doc.text(`VALID UNTIL: AUG ${expiryYear}`, 54, 51.5);

  // ================= PAGE 2: BACK =================
  doc.addPage([85.6, 54], 'landscape');

  // Navy Top Bar
  doc.setFillColor(0, 34, 68);
  doc.rect(0, 0, 85.6, 7, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(4.5);
  doc.setTextColor(197, 155, 39);
  doc.text('INSTITUTIONAL CARD POLICY', 3.5, 4.5);

  doc.setTextColor(255, 255, 255);
  doc.text('VERIFIED LEDGER', 62, 4.5);

  // Policy text
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(4);
  doc.setTextColor(50, 50, 50);

  doc.text('• This card is the property of OL-BRIGHT International College.', 3.5, 11);
  doc.text('  If found, please return it to the nearest campus registrar office.', 3.5, 14);
  doc.text('• Loss or theft must be reported immediately to the Registrar.', 3.5, 17);
  doc.text(`• Student Phone: ${student.phone || 'N/A'}`, 3.5, 20);
  doc.text(`• College Hotline: ${settings?.mainPhone || '+251 91 578 3741'}`, 3.5, 23);
  doc.text(`• Email: ${settings?.mainEmail || 'olbrightcollege@gmail.com'}`, 3.5, 26);

  // Bottom Divider
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.2);
  doc.line(3.5, 28.5, 82, 28.5);

  // Bottom Section: QR Code, Stamp & Signatures
  if (qrBase64) {
    try {
      doc.addImage(qrBase64, 'PNG', 3.5, 30, 18, 18);
    } catch (e) {}
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(3.5);
  doc.setTextColor(0, 34, 68);
  doc.text('SCAN TO VERIFY', 4, 50);

  // Stamp
  if (stampBase64) {
    try {
      doc.addImage(stampBase64, 'PNG', 26, 30, 18, 18);
    } catch (e) {}
  }

  // Registrar Signature
  if (regSigBase64) {
    try {
      doc.addImage(regSigBase64, 'PNG', 48, 31, 16, 11);
    } catch (e) {}
  }
  doc.setLineWidth(0.2);
  doc.setDrawColor(100, 100, 100);
  doc.line(48, 43, 64, 43);
  doc.setFontSize(3.5);
  doc.setTextColor(80, 80, 80);
  doc.text('Registrar Signature', 48, 46);

  // Authorized Signature
  if (authSigBase64) {
    try {
      doc.addImage(authSigBase64, 'PNG', 67, 31, 15, 11);
    } catch (e) {}
    doc.line(67, 43, 82, 43);
    doc.text('Authorized Seal', 67, 46);
  }

  const arrayBuffer = doc.output('arraybuffer');
  return Buffer.from(arrayBuffer);
}
