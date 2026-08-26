import { GoogleGenAI } from '@google/genai';
import type { BotSession, Language, PaymentRecord, PaymentStatus, StudentRegistration, StudyLevel } from '../types';
import { db } from './db';
import { registerStudentWithTransaction, submitPaymentWithTransaction, getServerFirestore } from './firebase';
import {
  validateImageBuffer,
  base64ToBuffer,
  uploadBufferToCloudinary,
  deleteFromCloudinary
} from './cloudinary';
import crypto from 'crypto';

const MAX_RECEIPT_BYTES = 5 * 1024 * 1024;

export interface BotResponseButton { text: string; actionPayload?: string; url?: string; webAppUrl?: string; }
export interface BotResponse { messageText: string; buttons?: BotResponseButton[]; photoUrl?: string; sessionState: BotSession; }

const labels: Record<Language, Record<string, string>> = {
  en: { home: 'Home', back: 'Back', cancel: 'Cancel', register: 'Apply / Register', programs: 'Programs', campuses: 'Campuses', fees: 'Fees', contact: 'Contact', payment: 'Submit payment', yes: 'Yes', no: 'No' },
  om: { home: 'Gara jalqabaa', back: 'Duubatti', cancel: 'Haqi', register: 'Galmaa’i', programs: 'Sagantaalee', campuses: 'Kaampasota', fees: 'Kaffaltii', contact: 'Quunnamtii', payment: 'Kaffaltii ergi', yes: 'Eeyyee', no: 'Lakki' },
  am: { home: 'ወደ መነሻ', back: 'ተመለስ', cancel: 'ሰርዝ', register: 'ይመዝገቡ', programs: 'ፕሮግራሞች', campuses: 'ካምፓሶች', fees: 'ክፍያ', contact: 'ያግኙን', payment: 'ክፍያ ያስገቡ', yes: 'አዎ', no: 'አይ' },
};

const l = (session: BotSession) => labels[session.language] ?? labels.en;
const now = () => new Date().toISOString();
const localized = (value: Record<Language, string>, language: Language) => value[language] || value.en;

/** Telegram mini apps must authenticate users by verified initData, never by a tg_id URL parameter. */
function appUrl(path = '/register-webapp'): string {
  const root = process.env.APP_URL?.replace(/\/$/, '');
  return root && /^https:\/\//i.test(root) ? `${root}${path}` : path;
}

function buttons(session: BotSession, items: BotResponseButton[] = []): BotResponseButton[] {
  return [...items, { text: l(session).home, actionPayload: 'NAV:HOME' }];
}

function response(session: BotSession, messageText: string, items: BotResponseButton[] = []): BotResponse {
  return { messageText, buttons: items, sessionState: session };
}

export function getOrCreateSession(telegramUserId: string, username?: string): BotSession {
  const data = db.get();
  let session = data.botSessions?.find(s => s.telegramUserId === telegramUserId);
  if (!session) {
    session = { telegramUserId, telegramUsername: username, language: 'om', step: 'MAIN_MENU', draft: {}, stepHistory: [] };
    // Save locally
    db.save(d => {
      if (!d.botSessions) d.botSessions = [];
      d.botSessions.push({ ...session! });
    });
    // Sync to Firestore in background
    const dbFs = getServerFirestore();
    if (dbFs) {
      dbFs.collection('botSessions').doc(telegramUserId).set(session).catch(err => {
        console.error('Background Firestore session creation failed:', err);
      });
    }
  } else if (username) {
    session.telegramUsername = username;
  }
  return session;
}

export function resetSession(telegramUserId: string): BotSession {
  const data = db.get();
  const existing = data.botSessions?.find(s => s.telegramUserId === telegramUserId);
  const language = existing?.language ?? 'om';
  const session: BotSession = { telegramUserId, language, step: 'MAIN_MENU', draft: {}, stepHistory: [] };
  
  // Save locally
  db.save(d => {
    if (!d.botSessions) d.botSessions = [];
    const idx = d.botSessions.findIndex(s => s.telegramUserId === telegramUserId);
    if (idx !== -1) {
      d.botSessions[idx] = { ...session };
    } else {
      d.botSessions.push({ ...session });
    }
  });

  // Sync to Firestore in background
  const dbFs = getServerFirestore();
  if (dbFs) {
    dbFs.collection('botSessions').doc(telegramUserId).set(session).catch(err => {
      console.error('Background Firestore session reset failed:', err);
    });
  }

  return session;
}

export async function saveSession(session: BotSession): Promise<void> {
  // Update local memory database which automatically syncs to db.json and Firestore in background
  db.save(data => {
    if (!data.botSessions) data.botSessions = [];
    const idx = data.botSessions.findIndex(s => s.telegramUserId === session.telegramUserId);
    if (idx !== -1) {
      data.botSessions[idx] = { ...session };
    } else {
      data.botSessions.push({ ...session });
    }
  });

  // Direct sync to Firestore botSessions collection
  const dbFs = getServerFirestore();
  if (dbFs) {
    try {
      const safeSession = JSON.parse(JSON.stringify(session));
      await dbFs.collection('botSessions').doc(session.telegramUserId).set(safeSession);
    } catch (err) {
      console.error('Error saving session directly to Firestore:', err);
    }
  }
}

function mainMenu(session: BotSession): BotResponse {
  session.step = 'MAIN_MENU';
  const text = session.language === 'om'
    ? 'Koolleejjii Idil-Addunyaa OL-BRIGHT\nBaga nagaan dhuftan! Tajaajila barbaaddan filadhaa:'
    : session.language === 'am'
    ? 'ኦል-ብራይት ዓለም አቀፍ ኮሌጅ\nእንኳን ወደ ኦል-ብራይት በደህና መጡ! እባክዎን አገልግሎት ይምረጡ፡'
    : 'OL-BRIGHT International College\nWelcome! Please select an option below:';

  return response(session, text, [
    { text: 'Admissions & Registration', actionPayload: 'MENU:ADMISSIONS' },
    { text: 'Student Portal', webAppUrl: appUrl('/register-webapp') },
    { text: 'Learning & E-Library', webAppUrl: appUrl('/register-webapp?view=library') },
    { text: 'OL-BRIGHT AI', actionPayload: 'MENU:AI' },
    { text: 'Tuition & Finance', actionPayload: 'MENU:FINANCE' },
    { text: 'College & Campus', actionPayload: 'MENU:CAMPUS' },
    { text: 'Settings & Account', actionPayload: 'MENU:SETTINGS' }
  ]);
}

function admissionsMenu(session: BotSession): BotResponse {
  session.step = 'MAIN_MENU';
  const existing = db.get().students.find(student => student.telegramUserId === session.telegramUserId && student.status !== 'CANCELLED');
  const introText = session.language === 'om'
    ? 'Galmee & Seensa (Admissions & Registration)\n\nKoolleejjii Idil-Addunyaa OL-BRIGHTitti galmaa\'uuf, kaampasii fi sagantaa filachuufi ragaalee erguuf "Mini App" gadii kanatti fayyadamaa.'
    : session.language === 'am'
    ? 'ምዝገባ እና ቅበላ (Admissions & Registration)\n\nበኦል-ብራይት ዓለም አቀፍ ኮሌጅ ለመመዝገብ፣ ካምፓስ እና ፕሮግራም ለመምረጥ አነስተኛውን የተማሪዎች አፕሊኬሽን (Mini App) ይክፈቱ።'
    : 'Admissions & Registration Portal\n\nTo apply for admission, choose your campus & program, or upload documents, open our official Student Mini App Portal below.';

  const statusText = existing 
    ? `\n\nActive Application Found: ${existing.applicationNumber}\nStatus: ${existing.status} | Payment: ${existing.paymentStatus}`
    : '';

  return response(session, `${introText}${statusText}`, [
    { text: 'Apply Now (Mini App)', webAppUrl: appUrl('/register-webapp') },
    { text: 'Check Application Status', webAppUrl: appUrl('/student-lookup') },
    ...(existing ? [{ text: 'View Application Details', actionPayload: 'APP:VIEW' }] : []),
    { text: l(session).home, actionPayload: 'NAV:HOME' }
  ]);
}

function studentPortalMenu(session: BotSession): BotResponse {
  session.step = 'MAIN_MENU';
  return response(session, 'OL-BRIGHT Student Portal\n\nAccess your student profile, application details, enrolled courses, and college documents directly via the Student Portal Mini App.', [
    { text: 'Open Student Portal', webAppUrl: appUrl('/register-webapp') },
    { text: 'Lookup Application Status', webAppUrl: appUrl('/student-lookup') },
    { text: l(session).home, actionPayload: 'NAV:HOME' }
  ]);
}

function libraryMenu(session: BotSession): BotResponse {
  session.step = 'MAIN_MENU';
  return response(session, 'Learning & E-Library Portal\n\nAccess online textbooks, digital course modules, curriculum materials, and the Student Information System (SIS).', [
    { text: 'Open Digital Library', webAppUrl: appUrl('/register-webapp?view=library') },
    { text: 'Open Student SIS & LMS', webAppUrl: appUrl('/register-webapp?view=sis') },
    { text: l(session).home, actionPayload: 'NAV:HOME' }
  ]);
}

function aiMenu(session: BotSession): BotResponse {
  session.step = 'MAIN_MENU';
  return response(session, 'OL-BRIGHT AI Assistant\n\nI am your 24/7 AI guide for OL-BRIGHT International College. Ask me any question about admissions, programs, tuition, or campus locations below!\n\nType your question directly in the chat:', [
    { text: 'Academic Programs', actionPayload: 'INFO:PROGRAMS' },
    { text: 'Tuition Fees', actionPayload: 'INFO:FEES' },
    { text: l(session).home, actionPayload: 'NAV:HOME' }
  ]);
}

function financeMenu(session: BotSession): BotResponse {
  session.step = 'MAIN_MENU';
  const account = db.get().settings?.paymentAccounts?.cbe || { accountName: 'OL-BRIGHT International College', accountNumber: '9596' };
  return response(session, `Tuition & Finance Portal\n\nView program tuition fees, bank details, or upload bank receipts for Finance verification.\n\nCommercial Bank of Ethiopia (CBE)\n• Account Name: ${account.accountName}\n• Account Number: \`${account.accountNumber}\`\n\nUpload payment receipts using our direct Student Mini App below.`, [
    { text: 'Program Fee List', actionPayload: 'INFO:FEES' },
    { text: 'Upload Receipt (Mini App)', webAppUrl: appUrl('/register-webapp') },
    { text: l(session).home, actionPayload: 'NAV:HOME' }
  ]);
}

function campusMenu(session: BotSession): BotResponse {
  session.step = 'MAIN_MENU';
  return response(session, 'College & Campus Information\n\nLearn more about OL-BRIGHT International College, our accredited campuses, programs, and administration contact information.', [
    { text: 'Active Campuses', actionPayload: 'INFO:CAMPUSES' },
    { text: 'Academic Programs', actionPayload: 'INFO:PROGRAMS' },
    { text: 'Contact Details', actionPayload: 'INFO:CONTACT' },
    { text: l(session).home, actionPayload: 'NAV:HOME' }
  ]);
}

function settingsMenu(session: BotSession): BotResponse {
  session.step = 'MAIN_MENU';
  return response(session, 'Settings & Account\n\nManage your language preferences or reset your Telegram session.', [
    { text: 'Change Language', actionPayload: 'INFO:LANGUAGE' },
    { text: 'Reset Session', actionPayload: 'BOT:RESET' },
    { text: l(session).home, actionPayload: 'NAV:HOME' }
  ]);
}

function dashboardMenu(session: BotSession): BotResponse {
  session.step = 'MAIN_MENU';
  return response(session, 'OL-BRIGHT Executive Admissions Dashboard\n\nAccess real-time admissions metrics, verified student lists, payment verifications, and college reports.', [
    { text: 'Open Executive Dashboard', webAppUrl: appUrl('/dashboard') },
    { text: l(session).home, actionPayload: 'NAV:HOME' }
  ]);
}

function startRegistration(session: BotSession): BotResponse {
  return admissionsMenu(session);
}

function campusSelection(session: BotSession): BotResponse {
  const campuses = db.get().campuses.filter(campus => campus.status === 'ACTIVE');
  if (!campuses.length) return response(session, 'Registration is currently unavailable. Please contact the college.');
  return response(session, 'Step 1 of 6: Choose your campus.', buttons(session, campuses.map(campus => ({ text: localized(campus.name, session.language), actionPayload: `REG:CAMPUS:${campus.id}` }))));
}

function entranceSelection(session: BotSession): BotResponse {
  const campusId = session.draft.campusId;
  const today = new Date().toISOString().slice(0, 10);
  const entrances = db.get().entrances.filter(entrance => entrance.campusId === campusId && entrance.status === 'OPEN' && entrance.openingDate <= today && entrance.closingDate >= today);
  if (!entrances.length) return response(session, 'Registration is closed for this campus. Choose another campus or contact the college.', buttons(session, [{ text: l(session).back, actionPayload: 'NAV:BACK' }]));
  session.step = 'SELECT_ENTRANCE';
  return response(session, 'Step 2 of 6: Choose an open intake.', buttons(session, entrances.map(entrance => ({ text: localized(entrance.name, session.language), actionPayload: `REG:ENTRANCE:${entrance.id}` }))));
}

function studyLevelSelection(session: BotSession): BotResponse {
  session.step = 'SELECT_STUDY_LEVEL';
  return response(session, 'Step 3 of 6: Choose your study level.', buttons(session, [
    { text: 'Degree', actionPayload: 'REG:LEVEL:DEGREE' }, { text: 'Diploma', actionPayload: 'REG:LEVEL:DIPLOMA' }, { text: 'Short training', actionPayload: 'REG:LEVEL:SHORT_TRAINING' },
  ]));
}

function programSelection(session: BotSession): BotResponse {
  const { campusId, entranceId, studyLevel } = session.draft;
  const programs = db.get().programs.filter(program => program.active && program.campusIds.includes(campusId ?? '') && program.studyLevel === studyLevel && program.availableEntranceIds.includes(entranceId ?? ''));
  if (!programs.length) return response(session, 'No available program matches your selections. Please choose another study level.', buttons(session, [{ text: l(session).back, actionPayload: 'NAV:BACK' }]));
  session.step = 'SELECT_PROGRAM';
  return response(session, 'Step 4 of 6: Choose your program.', buttons(session, programs.map(program => ({ text: localized(program.name, session.language), actionPayload: `REG:PROGRAM:${program.id}` }))));
}

function namePrompt(session: BotSession): BotResponse { session.step = 'ENTER_NAME'; return response(session, 'Step 5 of 6: Enter your full name as it appears on your official documents.', buttons(session, [{ text: l(session).cancel, actionPayload: 'NAV:CANCEL' }])); }
function phonePrompt(session: BotSession): BotResponse { session.step = 'ENTER_PHONE'; return response(session, 'Enter a valid Ethiopian phone number, for example +251911223344.', buttons(session, [{ text: l(session).back, actionPayload: 'NAV:BACK' }])); }
function residencePrompt(session: BotSession): BotResponse { session.step = 'ENTER_RESIDENCE'; return response(session, 'Enter your current city or residence.', buttons(session, [{ text: l(session).back, actionPayload: 'NAV:BACK' }])); }
function referralPrompt(session: BotSession): BotResponse { session.step = 'PROMPT_REFERRAL'; return response(session, 'Do you have a referral or promo code?', buttons(session, [{ text: l(session).yes, actionPayload: 'REG:REFERRAL:YES' }, { text: l(session).no, actionPayload: 'REG:REFERRAL:NO' }])); }
function referralInput(session: BotSession): BotResponse { session.step = 'ENTER_REFERRAL'; return response(session, 'Enter your referral code exactly as provided.', buttons(session, [{ text: l(session).back, actionPayload: 'NAV:BACK' }])); }

function validateDraft(session: BotSession): { valid: true; reason?: undefined } | { valid: false; reason: string } {
  const { campusId, entranceId, studyLevel, programId, fullName, phone, residence } = session.draft;
  const data = db.get(); const today = new Date().toISOString().slice(0, 10);
  const campus = data.campuses.find(item => item.id === campusId && item.status === 'ACTIVE');
  if (!campus) return { valid: false, reason: 'The selected campus is not active.' };
  const entrance = data.entrances.find(item => item.id === entranceId && item.campusId === campusId && item.status === 'OPEN' && item.openingDate <= today && item.closingDate >= today);
  if (!entrance) return { valid: false, reason: 'The selected intake is not open.' };
  const program = data.programs.find(item => item.id === programId && item.active && item.studyLevel === studyLevel && item.campusIds.includes(campusId!) && item.availableEntranceIds.includes(entranceId!));
  if (!program) return { valid: false, reason: 'The selected program is not available for this intake.' };
  if (!fullName || fullName.trim().length < 3 || fullName.length > 120) return { valid: false, reason: 'Enter your full name.' };
  if (!phone || !/^\+?251(?:9|7)\d{8}$/.test(phone.replace(/[\s-]/g, ''))) return { valid: false, reason: 'Enter a valid Ethiopian mobile number.' };
  if (!residence || residence.trim().length < 2 || residence.length > 120) return { valid: false, reason: 'Enter your residence.' };
  return { valid: true };
}

function review(session: BotSession, warning?: string): BotResponse {
  const valid = validateDraft(session); if (!valid.valid) return response(session, `${valid.reason} Please correct your information.`, buttons(session, [{ text: 'Restart registration', actionPayload: 'REG:START' }]));
  const data = db.get(); const draft = session.draft;
  const campus = data.campuses.find(item => item.id === draft.campusId)!; const entrance = data.entrances.find(item => item.id === draft.entranceId)!; const program = data.programs.find(item => item.id === draft.programId)!;
  const baseFees = db.getProgramFees(program, campus.id);
  const fee = db.calculateFee(baseFees.registrationFee, baseFees.tuitionFee, draft.referralCode, campus.id, program.id);
  session.step = 'REVIEW_INFO';
  return response(session, `${warning ? `${warning}\n\n` : ''}Review your application:\n\nName: ${draft.fullName}\nPhone: ${draft.phone}\nCampus: ${localized(campus.name, session.language)}\nIntake: ${localized(entrance.name, session.language)}\nProgram: ${localized(program.name, session.language)}\nRegistration fee: ${fee.originalRegistrationFee} ETB\nMonthly tuition: ${fee.originalTuitionFee} ETB\nDiscount: ${fee.discountAmount} ETB\nTotal due now: ${fee.finalTotal} ETB`, buttons(session, [{ text: 'Confirm application', actionPayload: 'REG:CONFIRM' }, { text: 'Restart', actionPayload: 'REG:START' }]));
}

function nextApplicationNumber(students: StudentRegistration[]): string {
  const year = new Date().getFullYear(); let serial = students.length + 1001; let value = `OLB-${year}-${String(serial).padStart(6, '0')}`;
  while (students.some(student => student.applicationNumber === value)) { serial += 1; value = `OLB-${year}-${String(serial).padStart(6, '0')}`; }
  return value;
}

async function confirmRegistration(session: BotSession): Promise<BotResponse> {
  const valid = validateDraft(session); if (!valid.valid) return review(session, valid.reason);
  let result: StudentRegistration | undefined; let failure = ''; let alreadyExists = false;
  
  const dataSnapshot = db.get();
  const existing = dataSnapshot.students.find(student => student.telegramUserId === session.telegramUserId && student.status !== 'CANCELLED');
  if (existing) {
    session.editingStudentId = existing.id;
    return applicationView(session);
  }

  const draft = session.draft;
  const program = dataSnapshot.programs.find(item => item.id === draft.programId)!;
  const feeBase = db.getProgramFees(program, draft.campusId);
  const fee = db.calculateFee(feeBase.registrationFee, feeBase.tuitionFee, draft.referralCode, draft.campusId, program.id);
  
  if (draft.referralCode && !fee.appliedReferralCode) {
    failure = 'That referral code is no longer valid. Please review the application again.';
    return review(session, failure);
  }

  let campaignId: string | undefined;
  if (fee.appliedReferralCode) {
    const campaign = dataSnapshot.referralCampaigns.find(item => item.code.trim().toUpperCase() === fee.appliedReferralCode!.toUpperCase());
    if (!campaign || (campaign.usageLimit > 0 && campaign.usedCount >= campaign.usageLimit)) {
      failure = 'That referral code has reached its usage limit. Please review the application again.';
      return review(session, failure);
    }
    campaignId = campaign.id;
  }

  const generatedId = `std_${crypto.randomUUID()}`;
  const generatedAppNum = nextApplicationNumber(dataSnapshot.students);
  const newStudent: StudentRegistration = {
    id: generatedId,
    applicationNumber: generatedAppNum,
    fullName: draft.fullName!.trim(),
    phone: draft.phone!.replace(/[\s-]/g, ''),
    telegramUserId: session.telegramUserId,
    telegramUsername: session.telegramUsername,
    residence: draft.residence!.trim(),
    language: session.language,
    campusId: draft.campusId!,
    entranceId: draft.entranceId!,
    entranceResult: draft.entranceResult,
    studyLevel: draft.studyLevel!,
    programId: draft.programId!,
    referralCode: fee.appliedReferralCode,
    feeBreakdown: fee,
    paymentStatus: 'PENDING',
    status: 'PAYMENT_PENDING',
    createdAt: now(),
    updatedAt: now()
  };

  try {
    await registerStudentWithTransaction(newStudent, undefined, campaignId);
    result = newStudent;
  } catch (err: any) {
    if (err.message === 'DUPLICATE_APPLICATION') {
      const reFetched = db.get().students.find(student => student.telegramUserId === session.telegramUserId && student.status !== 'CANCELLED');
      if (reFetched) {
        session.editingStudentId = reFetched.id;
        return applicationView(session);
      }
      return response(session, 'You already have an active application. Please check your status.');
    } else if (err.message === 'REFERRAL_LIMIT_EXCEEDED') {
      return review(session, 'That referral code has reached its usage limit. Please review the application again.');
    } else {
      console.error('Firestore transaction error during registration:', err);
      return response(session, 'Failed to submit application. Please try again.');
    }
  }

  // Save changes locally in memory cache
  db.save(data => {
    if (campaignId) {
      const campaign = data.referralCampaigns.find(c => c.id === campaignId);
      if (campaign) campaign.usedCount = (campaign.usedCount || 0) + 1;
    }
    data.students.push(newStudent);
  });

  session.editingStudentId = result.id; session.draft = {}; session.stepHistory = []; session.step = 'PAYMENT_INFO';
  return response(session, `Application submitted successfully.\n\nApplication number: ${result.applicationNumber}\nTotal due: ${result.feeBreakdown.finalTotal} ETB\n\nSubmit your payment receipt or transaction reference for Finance to verify.`, buttons(session, [{ text: l(session).payment, actionPayload: 'PAYMENT:START' }, { text: 'View application', actionPayload: 'APP:VIEW' }]));
}

function paymentInfo(session: BotSession): BotResponse {
  const student = db.get().students.find(item => item.id === session.editingStudentId && item.telegramUserId === session.telegramUserId) ?? db.get().students.find(item => item.telegramUserId === session.telegramUserId && item.status !== 'CANCELLED');
  if (!student) return mainMenu(session);
  session.editingStudentId = student.id; session.step = 'PAYMENT_INFO';
  const account = db.get().settings.paymentAccounts.cbe;
  return response(session, `Payment instructions\n\nApplication: ${student.applicationNumber}\nAmount: ${student.feeBreakdown.finalTotal} ETB\nBank: Commercial Bank of Ethiopia\nAccount name: ${account.accountName}\nAccount number: ${account.accountNumber}\n\nAfter payment, upload a receipt image or enter the transaction reference.`, buttons(session, [{ text: 'Upload receipt', actionPayload: 'PAYMENT:RECEIPT' }, { text: 'Enter reference', actionPayload: 'PAYMENT:REFERENCE' }]));
}

function receiptPrompt(session: BotSession): BotResponse { session.step = 'UPLOAD_RECEIPT'; return response(session, 'Upload a PNG, JPG, or WEBP receipt image (maximum 5 MB).', buttons(session, [{ text: 'Enter reference instead', actionPayload: 'PAYMENT:REFERENCE' }])); }
function referencePrompt(session: BotSession): BotResponse { session.step = 'ENTER_PAYMENT_REF'; return response(session, 'Enter the transaction reference number from your payment receipt.', buttons(session, [{ text: l(session).back, actionPayload: 'NAV:BACK' }])); }

function validReceipt(value: string): boolean { return /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/i.test(value) && Buffer.byteLength(value, 'utf8') <= MAX_RECEIPT_BYTES; }

async function submitPayment(session: BotSession): Promise<BotResponse> {
  const referenceNumber = session.draft.referenceNumber?.trim(); const receiptUrl = session.draft.receiptDataUrl;
  if (!referenceNumber && !receiptUrl) return response(session, 'Add a payment reference or a receipt image before submitting.');
  if (referenceNumber && !/^[A-Za-z0-9._/-]{4,80}$/.test(referenceNumber)) return response(session, 'Enter a valid payment reference (4–80 letters, digits, dot, dash, slash, or underscore).');
  
  let cloudinaryResult: { secure_url: string; public_id: string } | null = null;
  if (receiptUrl) {
    try {
      const buffer = base64ToBuffer(receiptUrl);
      const validation = validateImageBuffer(buffer);
      if (!validation.valid) {
        return response(session, `The receipt is invalid: ${validation.error || 'unsupported image format.'}`);
      }
      cloudinaryResult = await uploadBufferToCloudinary(buffer, 'receipts');
    } catch (uploadErr: any) {
      console.error('Cloudinary upload error in bot submitPayment:', uploadErr);
      return response(session, 'Failed to upload receipt to secure cloud storage. Please try again.');
    }
  }

  const dataSnapshot = db.get();
  const student = dataSnapshot.students.find(item => item.id === session.editingStudentId && item.telegramUserId === session.telegramUserId) ?? dataSnapshot.students.find(item => item.telegramUserId === session.telegramUserId && item.status !== 'CANCELLED');
  if (!student) {
    if (cloudinaryResult) {
      await deleteFromCloudinary(cloudinaryResult.public_id).catch(err => console.error(err));
    }
    return response(session, 'No active application was found.');
  }

  const generatedPaymentId = `pay_${crypto.randomUUID()}`;
  const refNum = referenceNumber ?? `RECEIPT-${Date.now()}`;
  const payment: PaymentRecord = {
    id: generatedPaymentId,
    studentId: student.id,
    applicationNumber: student.applicationNumber,
    amount: student.feeBreakdown.finalTotal,
    method: 'CBE_BIRR',
    referenceNumber: refNum,
    receiptUrl: cloudinaryResult ? cloudinaryResult.secure_url : undefined,
    receiptPublicId: cloudinaryResult ? cloudinaryResult.public_id : undefined,
    status: 'PENDING' as PaymentStatus,
    createdAt: now()
  };

  try {
    await submitPaymentWithTransaction(payment, student.id);
  } catch (err: any) {
    // Cleanup on failure
    if (cloudinaryResult) {
      await deleteFromCloudinary(cloudinaryResult.public_id).catch(cleanupErr => console.error(cleanupErr));
    }
    if (err.message === 'DUPLICATE_PENDING_PAYMENT') {
      return response(session, 'A pending payment submission already exists for this application. Please wait for Finance to review it.', buttons(session, [{ text: 'View application', actionPayload: 'APP:VIEW' }]));
    } else {
      console.error('Firestore transaction error during payment submission:', err);
      return response(session, 'Failed to submit payment. Please try again.');
    }
  }

  // Update memory cache
  db.save(data => {
    const s = data.students.find(item => item.id === student.id);
    if (s) {
      s.status = 'PAYMENT_SUBMITTED';
      s.paymentStatus = 'PENDING';
      s.updatedAt = now();
      if (cloudinaryResult) {
        s.receiptDataUrl = cloudinaryResult.secure_url;
        s.receiptPublicId = cloudinaryResult.public_id;
      }
    }
    data.payments.push(payment);
  });

  session.draft.receiptDataUrl = undefined; session.draft.referenceNumber = undefined; session.step = 'CONFIRMED';
  return response(session, `Your payment submission has been received for application ${student.applicationNumber}. It is awaiting Finance verification.`, buttons(session, [{ text: 'View application', actionPayload: 'APP:VIEW' }]));
}

function applicationView(session: BotSession): BotResponse {
  const student = db.get().students.find(item => item.id === session.editingStudentId && item.telegramUserId === session.telegramUserId) ?? db.get().students.find(item => item.telegramUserId === session.telegramUserId && item.status !== 'CANCELLED');
  if (!student) return mainMenu(session);
  const campus = db.get().campuses.find(item => item.id === student.campusId); const program = db.get().programs.find(item => item.id === student.programId);
  return response(session, `Application number: ${student.applicationNumber}\nName: ${student.fullName}\nCampus: ${campus ? localized(campus.name, session.language) : student.campusId}\nProgram: ${program ? localized(program.name, session.language) : student.programId}\nAmount: ${student.feeBreakdown.finalTotal} ETB\nPayment status: ${student.paymentStatus}`, buttons(session, student.paymentStatus === 'VERIFIED' ? [] : [{ text: l(session).payment, actionPayload: 'PAYMENT:START' }]));
}

function campusInfo(session: BotSession): BotResponse { const text = db.get().campuses.map(campus => `${localized(campus.name, session.language)} (${campus.status})\n${localized(campus.address, session.language)}\n${campus.phone}`).join('\n\n'); return response(session, text, buttons(session, [{ text: l(session).register, actionPayload: 'REG:START' }])); }
function programInfo(session: BotSession): BotResponse { const text = db.get().programs.filter(program => program.active).map(program => `${localized(program.name, session.language)}\n${program.studyLevel} · ${localized(program.duration, session.language)}`).join('\n\n'); return response(session, text || 'No programs are currently available.', buttons(session, [{ text: l(session).register, actionPayload: 'REG:START' }])); }
function feeInfo(session: BotSession): BotResponse { const text = db.get().programs.filter(program => program.active).map(program => { const fee = db.getProgramFees(program); return `${localized(program.name, session.language)}: Registration ${fee.registrationFee} ETB, monthly tuition ${fee.tuitionFee} ETB`; }).join('\n'); return response(session, text, buttons(session, [{ text: l(session).register, actionPayload: 'REG:START' }])); }
function contactInfo(session: BotSession): BotResponse { const settings = db.get().settings; return response(session, `Phone: ${settings.mainPhone}\nEmail: ${settings.mainEmail}\nWebsite: ${settings.website ?? 'Not available'}`, buttons(session)); }
function languageMenu(session: BotSession): BotResponse { return response(session, 'Choose your language.', buttons(session, [{ text: 'Afaan Oromoo', actionPayload: 'LANG:om' }, { text: 'አማርኛ', actionPayload: 'LANG:am' }, { text: 'English', actionPayload: 'LANG:en' }])); }

export async function getAIAnswer(userQuery: string, session: BotSession): Promise<string> {
  const question = userQuery.trim().slice(0, 1000);
  if (!question) return 'Please send a question.';
  
  // Rate limiting logic: Max 5 AI queries per minute per session
  const nowMs = Date.now();
  const draft = session.draft as any;
  const lastTime = draft.lastAIQueryTime ? Number(draft.lastAIQueryTime) : 0;
  const count = draft.aiQueryCount ? Number(draft.aiQueryCount) : 0;
  
  if (nowMs - lastTime < 60000) {
    if (count >= 5) {
      return 'You have reached the rate limit for AI questions. Please wait a moment before asking another question, or contact support.';
    }
    draft.aiQueryCount = count + 1;
  } else {
    draft.lastAIQueryTime = nowMs;
    draft.aiQueryCount = 1;
  }

  const settings = db.get().settings;
  if (!process.env.GEMINI_API_KEY) {
    return `For verified information, contact ${settings.mainPhone} or ${settings.mainEmail}.`;
  }

  const officialKnowledgeList = db.get().officialKnowledge || [];
  const formattedOfficialKnowledge = officialKnowledgeList.map(item => 
    `Topic: ${item.topic}\nQuestion: ${item.question}\nAnswer: ${item.answer[session.language] || item.answer.en}`
  ).join('\n\n');

  const publicFacts = `College Name: OL-BRIGHT International College
Main Phone: ${settings.mainPhone}
Main Email: ${settings.mainEmail}
Website: ${settings.website || 'https://olbright.edu.et'}

Available Campuses:
${db.get().campuses.map(c => `- ${c.name.en} (${c.status}): Located at ${c.address.en}. Phone: ${c.phone}`).join('\n')}

Active Programs:
${db.get().programs.filter(p => p.active).map(p => `- ${p.name.en} (${p.studyLevel}): Duration ${p.duration.en}. Entry requirements: ${p.entryRequirements.en}`).join('\n')}

Approved College Q&A:
${formattedOfficialKnowledge}`;

  try {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });

    const result = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: question,
      config: {
        systemInstruction: `You are an AI assistant for OL-BRIGHT International College.
Answer the user's question STRICTLY using ONLY the approved public facts and college Q&A provided below.
If the answer is NOT explicitly available in the facts, you MUST reply verbatim with: "Please contact the college administration for verified information."
Do not extrapolate, speculate, or make up facts. Keep the response helpful, direct, and concise in the language of the user's inquiry.

Approved College Facts & Q&A:
${publicFacts}`,
        temperature: 0.1
      }
    });

    return result.text?.trim() || 'Please contact the college administration for verified information.';
  } catch (err) {
    console.error('AI generateContent error, falling back to basic info:', err);
    return 'The assistant is temporarily unavailable. Please contact the college administration for verified information.';
  }
}

function saveDraftForLater(session: BotSession): void { if (Object.keys(session.draft).length) session.savedDraft = { ...session.draft }; session.draft = {}; session.stepHistory = []; }
function back(session: BotSession): BotResponse { switch (session.step) { case 'SELECT_ENTRANCE': session.step = 'SELECT_CAMPUS'; return campusSelection(session); case 'SELECT_STUDY_LEVEL': return entranceSelection(session); case 'SELECT_PROGRAM': return studyLevelSelection(session); case 'ENTER_NAME': return programSelection(session); case 'ENTER_PHONE': return namePrompt(session); case 'ENTER_RESIDENCE': return phonePrompt(session); case 'PROMPT_REFERRAL': return residencePrompt(session); case 'ENTER_REFERRAL': return referralPrompt(session); case 'REVIEW_INFO': return referralPrompt(session); case 'ENTER_PAYMENT_REF': case 'UPLOAD_RECEIPT': return paymentInfo(session); default: return mainMenu(session); } }

export async function handleBotMessage(telegramUserId: string, userMessage?: string, actionPayload?: string, username?: string, receiptDataUrl?: string): Promise<BotResponse> {
  const session = getOrCreateSession(telegramUserId, username);
  const result = await processBotMessage(session, userMessage, actionPayload, receiptDataUrl);
  
  // Save updated session state to db (which persists to local file + Firestore botSessions collection)
  await saveSession(session);

  return result;
}

async function processBotMessage(session: BotSession, userMessage?: string, actionPayload?: string, receiptDataUrl?: string): Promise<BotResponse> {
  if (actionPayload) {
    if (actionPayload === 'NAV:HOME') { saveDraftForLater(session); return mainMenu(session); }
    if (actionPayload === 'NAV:CANCEL') { session.draft = {}; session.savedDraft = undefined; return mainMenu(session); }
    if (actionPayload === 'NAV:BACK') return back(session);
    if (actionPayload.startsWith('LANG:')) { const language = actionPayload.slice(5) as Language; if (language === 'en' || language === 'om' || language === 'am') session.language = language; return mainMenu(session); }
    if (actionPayload === 'REG:START') return startRegistration(session);
    
    // Strict Campus Validation
    if (actionPayload.startsWith('REG:CAMPUS:')) {
      const campusId = actionPayload.slice(11);
      const campusExistsAndActive = db.get().campuses.some(c => c.id === campusId && c.status === 'ACTIVE');
      if (!campusExistsAndActive) {
        return campusSelection(session);
      }
      session.draft = { campusId }; // No defaults or fallbacks!
      return entranceSelection(session);
    }
    
    // Strict Entrance Validation
    if (actionPayload.startsWith('REG:ENTRANCE:')) {
      const entranceId = actionPayload.slice(13);
      const campusId = session.draft.campusId;
      if (!campusId) return campusSelection(session);
      
      const today = new Date().toISOString().slice(0, 10);
      const entrance = db.get().entrances.find(item => 
        item.id === entranceId && 
        item.campusId === campusId && 
        item.status === 'OPEN' && 
        item.openingDate <= today && 
        item.closingDate >= today
      );
      if (!entrance) {
        return entranceSelection(session);
      }
      session.draft.entranceId = entranceId;
      return studyLevelSelection(session);
    }
    
    // Strict Level Validation
    if (actionPayload.startsWith('REG:LEVEL:')) {
      const level = actionPayload.slice(10) as StudyLevel;
      if (!['DEGREE', 'DIPLOMA', 'SHORT_TRAINING'].includes(level)) {
        return studyLevelSelection(session);
      }
      session.draft.studyLevel = level;
      return programSelection(session);
    }
    
    // Strict Program Validation
    if (actionPayload.startsWith('REG:PROGRAM:')) {
      const programId = actionPayload.slice(12);
      const { campusId, entranceId, studyLevel } = session.draft;
      if (!campusId) return campusSelection(session);
      if (!entranceId) return entranceSelection(session);
      if (!studyLevel) return studyLevelSelection(session);
      
      const program = db.get().programs.find(item => 
        item.id === programId && 
        item.active && 
        item.studyLevel === studyLevel && 
        item.campusIds.includes(campusId) && 
        item.availableEntranceIds.includes(entranceId)
      );
      if (!program) {
        return programSelection(session);
      }
      session.draft.programId = programId;
      return namePrompt(session);
    }
    
    if (actionPayload === 'MENU:ADMISSIONS') return admissionsMenu(session);
    if (actionPayload === 'MENU:PORTAL') return studentPortalMenu(session);
    if (actionPayload === 'MENU:LIBRARY') return libraryMenu(session);
    if (actionPayload === 'MENU:AI') return aiMenu(session);
    if (actionPayload === 'MENU:FINANCE') return financeMenu(session);
    if (actionPayload === 'MENU:CAMPUS') return campusMenu(session);
    if (actionPayload === 'MENU:SETTINGS') return settingsMenu(session);
    if (actionPayload === 'MENU:DASHBOARD') return dashboardMenu(session);
    if (actionPayload === 'BOT:RESET') { resetSession(session.telegramUserId); return mainMenu(session); }

    if (actionPayload === 'REG:REFERRAL:YES') return referralInput(session);
    if (actionPayload === 'REG:REFERRAL:NO') { session.draft.referralCode = undefined; return review(session); }
    if (actionPayload === 'REG:CONFIRM') return await confirmRegistration(session);
    if (actionPayload === 'PAYMENT:START') return paymentInfo(session);
    if (actionPayload === 'PAYMENT:RECEIPT') return receiptPrompt(session);
    if (actionPayload === 'PAYMENT:REFERENCE') return referencePrompt(session);
    if (actionPayload === 'APP:VIEW') return applicationView(session);
    if (actionPayload === 'INFO:PROGRAMS') return programInfo(session);
    if (actionPayload === 'INFO:FEES') return feeInfo(session);
    if (actionPayload === 'INFO:CAMPUSES') return campusInfo(session);
    if (actionPayload === 'INFO:CONTACT') return contactInfo(session);
    if (actionPayload === 'INFO:LANGUAGE') return languageMenu(session);
    return mainMenu(session);
  }
  if (receiptDataUrl) {
    if (session.step !== 'UPLOAD_RECEIPT') return response(session, 'Choose “Upload receipt” before sending a receipt image.');
    session.draft.receiptDataUrl = receiptDataUrl;
    return await submitPayment(session);
  }
  const input = userMessage?.trim(); if (!input) return renderCurrentStep(session);
  const inputLower = input.toLowerCase();

  if (/^\/(start|menu)$/i.test(inputLower)) return mainMenu(session);

  // Direct Keyword / Command Matching for the 7 Main Functions
  if (/^\/(admissions|apply|register)$/i.test(inputLower) || 
      /^(apply|galmaa'i|galmaai|galmaa'uu|yemezgebu|ይመዝገቡ|register|registration|admissions|galmee|seensa)$/i.test(inputLower) ||
      input.includes('Admissions') || input.includes('Registration') || input.includes('Galmee')) {
    return admissionsMenu(session);
  }

  if (/^\/portal$/i.test(inputLower) || /^(student portal|portal|poortaalii)$/i.test(inputLower) || input.includes('Portal')) {
    return studentPortalMenu(session);
  }

  if (/^\/(library|lms|sis|e-library)$/i.test(inputLower) || /^(library|lms|sis|learning|e-library|kitaaba)$/i.test(inputLower) || input.includes('Library')) {
    return libraryMenu(session);
  }

  if (/^\/ai$/i.test(inputLower) || /^(ai|assistant|ol-bright ai|bot)$/i.test(inputLower) || input.includes('AI')) {
    return aiMenu(session);
  }

  if (/^\/(finance|tuition|fees|payment)$/i.test(inputLower) || /^(finance|tuition|fees|payment|kaffaltii|ክፍያ)$/i.test(inputLower) || input.includes('Tuition') || input.includes('Finance')) {
    return financeMenu(session);
  }

  if (/^\/(campus|campuses|programs)$/i.test(inputLower) || /^(campus|campuses|college|kaampasii|ኮሌጅ)$/i.test(inputLower) || input.includes('Campus') || input.includes('College')) {
    return campusMenu(session);
  }

  if (/^\/(settings|language)$/i.test(inputLower) || /^(settings|language|account|qindaa'ina|መቼቶች)$/i.test(inputLower) || input.includes('Settings')) {
    return settingsMenu(session);
  }

  if (/^\/dashboard$/i.test(inputLower) || /^(dashboard|executive dashboard)$/i.test(inputLower) || input.includes('Dashboard')) {
    return dashboardMenu(session);
  }
  
  switch (session.step) {
    case 'ENTER_NAME': {
      const nameVal = input.trim();
      if (nameVal.length < 3 || nameVal.length > 120) {
        return response(session, 'Name must be between 3 and 120 characters. Please enter a valid name.', buttons(session, [{ text: l(session).cancel, actionPayload: 'NAV:CANCEL' }]));
      }
      session.draft.fullName = nameVal;
      return phonePrompt(session);
    }
    case 'ENTER_PHONE': {
      const phoneVal = input.replace(/[\s-]/g, '');
      if (!/^(?:\+251|0)?[79]\d{8}$/.test(phoneVal)) {
        return response(session, 'Please enter a valid Ethiopian phone number (e.g. +251911223344 or 0911223344).', buttons(session, [{ text: l(session).back, actionPayload: 'NAV:BACK' }]));
      }
      session.draft.phone = phoneVal;
      return residencePrompt(session);
    }
    case 'ENTER_RESIDENCE': {
      const resVal = input.trim();
      if (resVal.length < 2 || resVal.length > 120) {
        return response(session, 'Residence must be between 2 and 120 characters. Please enter your residence.', buttons(session, [{ text: l(session).back, actionPayload: 'NAV:BACK' }]));
      }
      session.draft.residence = resVal;
      return referralPrompt(session);
    }
    case 'ENTER_REFERRAL': {
      const refVal = input.trim().toUpperCase().slice(0, 40);
      if (!refVal) {
        return response(session, 'Referral code cannot be empty.', buttons(session, [{ text: l(session).back, actionPayload: 'NAV:BACK' }]));
      }
      const campaign = db.get().referralCampaigns.find(c => c.code.trim().toUpperCase() === refVal);
      const today = new Date().toISOString().split('T')[0];
      if (!campaign) {
        return response(session, 'Invalid referral code. Please enter a valid code or select "No" if you do not have one.', buttons(session, [{ text: l(session).back, actionPayload: 'NAV:BACK' }, { text: 'No, skip referral', actionPayload: 'REG:REFERRAL:NO' }]));
      }
      if (campaign.status !== 'ACTIVE') {
        return response(session, 'This referral campaign is inactive. Please enter another code or skip.', buttons(session, [{ text: l(session).back, actionPayload: 'NAV:BACK' }, { text: 'No, skip referral', actionPayload: 'REG:REFERRAL:NO' }]));
      }
      if (campaign.usageLimit && campaign.usedCount >= campaign.usageLimit) {
        return response(session, 'This referral code has reached its usage limit.', buttons(session, [{ text: l(session).back, actionPayload: 'NAV:BACK' }, { text: 'No, skip referral', actionPayload: 'REG:REFERRAL:NO' }]));
      }
      if (campaign.startDate && today < campaign.startDate) {
        return response(session, 'This referral code is not active yet.', buttons(session, [{ text: l(session).back, actionPayload: 'NAV:BACK' }, { text: 'No, skip referral', actionPayload: 'REG:REFERRAL:NO' }]));
      }
      if (campaign.expiryDate && today > campaign.expiryDate) {
        return response(session, 'This referral code has expired.', buttons(session, [{ text: l(session).back, actionPayload: 'NAV:BACK' }, { text: 'No, skip referral', actionPayload: 'REG:REFERRAL:NO' }]));
      }
      
      if (campaign.campusIds && campaign.campusIds.length > 0 && session.draft.campusId && !campaign.campusIds.includes(session.draft.campusId) && !campaign.campusIds.includes('ALL_CAMPUSES')) {
        return response(session, 'This referral code is not valid for your selected campus.', buttons(session, [{ text: l(session).back, actionPayload: 'NAV:BACK' }, { text: 'No, skip referral', actionPayload: 'REG:REFERRAL:NO' }]));
      }
      if (campaign.programIds && campaign.programIds.length > 0 && session.draft.programId && !campaign.programIds.includes(session.draft.programId)) {
        return response(session, 'This referral code is not valid for your selected program.', buttons(session, [{ text: l(session).back, actionPayload: 'NAV:BACK' }, { text: 'No, skip referral', actionPayload: 'REG:REFERRAL:NO' }]));
      }

      session.draft.referralCode = refVal;
      return review(session);
    }
    case 'ENTER_PAYMENT_REF': {
      const refVal = input.trim();
      if (!/^[A-Za-z0-9._/-]{4,80}$/.test(refVal)) {
        return response(session, 'Enter a valid payment reference (4–80 letters, digits, dot, dash, slash, or underscore).', buttons(session, [{ text: l(session).back, actionPayload: 'NAV:BACK' }]));
      }
      session.draft.referenceNumber = refVal;
      return await submitPayment(session);
    }
    default: {
      return response(session, await getAIAnswer(input, session), buttons(session, [{ text: l(session).register, actionPayload: 'REG:START' }]));
    }
  }
}

export function renderCurrentStep(session: BotSession): BotResponse { switch (session.step) { case 'SELECT_CAMPUS': return campusSelection(session); case 'SELECT_ENTRANCE': return entranceSelection(session); case 'SELECT_STUDY_LEVEL': return studyLevelSelection(session); case 'SELECT_PROGRAM': return programSelection(session); case 'ENTER_NAME': return namePrompt(session); case 'ENTER_PHONE': return phonePrompt(session); case 'ENTER_RESIDENCE': return residencePrompt(session); case 'PROMPT_REFERRAL': return referralPrompt(session); case 'ENTER_REFERRAL': return referralInput(session); case 'REVIEW_INFO': return review(session); case 'PAYMENT_INFO': return paymentInfo(session); case 'UPLOAD_RECEIPT': return receiptPrompt(session); case 'ENTER_PAYMENT_REF': return referencePrompt(session); case 'EXISTING_REGISTRATION': return applicationView(session); default: return mainMenu(session); } }
export const buildPaymentInfoResponse = paymentInfo;
