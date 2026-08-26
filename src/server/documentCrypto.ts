import crypto from 'crypto';
import { AcademicDocument, StudentRegistration, Program } from '../types';

/**
 * Builds a deterministic canonical string representation of an official academic document.
 * Field order is strictly fixed and values are normalized.
 */
export function buildDocumentCanonicalPayload(
  doc: Partial<AcademicDocument>,
  student?: Partial<StudentRegistration> | null,
  program?: Partial<Program> | null
): string {
  const metadata = doc.metadata || {};
  
  const payloadObj = {
    documentId: String(doc.id || '').trim(),
    studentId: String(doc.studentId || student?.id || '').trim(),
    studentFullName: String(student?.fullName || metadata.studentName || '').trim().toUpperCase(),
    documentType: String(doc.documentType || '').trim(),
    version: Number(doc.version || 1),
    academicYear: String(doc.academicYear || '').trim(),
    semester: String(doc.semester || '').trim(),
    issuingCampusId: String(doc.issuingCampusId || student?.campusId || '').trim(),
    programId: String(student?.programId || metadata.programId || program?.id || '').trim(),
    cgpa: Number(metadata.cgpa !== undefined ? metadata.cgpa : 0).toFixed(2),
    gpa: Number(metadata.gpa !== undefined ? metadata.gpa : 0).toFixed(2),
    academicStatus: String(metadata.academicStatus || '').trim(),
    graduationDate: String(metadata.graduationDate || '').trim(),
    degreeClass: String(metadata.degreeClass || '').trim(),
    totalCredits: Number(metadata.totalCredits || metadata.totalCreditsCompleted || 0)
  };

  return JSON.stringify(payloadObj);
}

/**
 * Generates a SHA-256 cryptographic digest string for an academic credential.
 */
export function computeDocumentHash(
  doc: Partial<AcademicDocument>,
  student?: Partial<StudentRegistration> | null,
  program?: Partial<Program> | null
): string {
  const canonicalString = buildDocumentCanonicalPayload(doc, student, program);
  return crypto.createHash('sha256').update(canonicalString).digest('hex');
}

/**
 * Recomputes and verifies the hash integrity of an official academic document.
 */
export function verifyDocumentHash(
  doc: AcademicDocument,
  student?: StudentRegistration | null,
  program?: Program | null
): { hashValid: boolean; tamperDetected: boolean; computedHash: string; storedHash: string } {
  const computedHash = computeDocumentHash(doc, student, program);
  const storedHash = doc.documentHash || '';

  if (!storedHash) {
    // Legacy document without stored hash
    return {
      hashValid: true,
      tamperDetected: false,
      computedHash,
      storedHash
    };
  }

  const matches = storedHash.toLowerCase() === computedHash.toLowerCase();

  return {
    hashValid: matches,
    tamperDetected: !matches,
    computedHash,
    storedHash
  };
}

/**
 * Generates a collision-resistant unique verification code (e.g. VRF-9X4B72).
 */
export function generateUniqueVerificationCode(existingDocs: AcademicDocument[] = []): string {
  const existingCodes = new Set((existingDocs || []).map(d => d.verificationCode?.toUpperCase()));
  let code = '';
  let attempts = 0;
  
  do {
    const randomHex = crypto.randomBytes(4).toString('hex').toUpperCase();
    code = `VRF-${randomHex}`;
    attempts++;
  } while (existingCodes.has(code) && attempts < 100);

  return code;
}

/**
 * Generates a clean official document ID with timestamp & random token.
 */
export function generateDocumentId(prefix: string = 'DOC'): string {
  const year = new Date().getFullYear();
  const timestamp = Date.now().toString().slice(-6);
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${year}-${timestamp}-${rand}`;
}
