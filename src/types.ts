/**
 * Core domain types for the college admission, payment, and Telegram bot system.
 * Store all timestamps as ISO 8601 strings (for example, 2026-08-08T09:30:00.000Z).
 */

export type Language = 'om' | 'am' | 'en';
export type IsoDate = string;
export type IsoDateTime = string;
export type EntityId = string;
export type CurrencyAmount = number; // ETB; validate as a non-negative finite number at runtime.

export type LocalizedText = Readonly<Record<Language, string>>;

export type CampusStatus = 'ACTIVE' | 'COMING_SOON';
export type EntranceStatus = 'OPEN' | 'CLOSED';
export type StudyLevel = 'DEGREE' | 'DIPLOMA' | 'SHORT_TRAINING';
export type PaymentStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';
export type Gender = 'MALE' | 'FEMALE' | 'OTHER' | 'PREFER_NOT_TO_SAY';
export type StudyShift = 'REGULAR' | 'EXTENSION' | 'WEEKEND' | 'ONLINE';

export interface Campus {
  id: EntityId;
  code: string;
  name: LocalizedText;
  address: LocalizedText;
  status: CampusStatus;
  phone: string;
  email: string;
  mapLink?: string;
}

export interface Entrance {
  id: EntityId;
  campusId: EntityId;
  academicYear: string;
  name: LocalizedText;
  openingDate: IsoDate;
  closingDate: IsoDate;
  capacity?: number;
  status: EntranceStatus;
}

export interface ProgramFees {
  monthlyTuition: CurrencyAmount;
  registration: CurrencyAmount;
}

export interface Program {
  id: EntityId;
  name: LocalizedText;
  campusIds: EntityId[];
  studyLevel: StudyLevel;
  duration: LocalizedText;
  entryRequirements: LocalizedText;
  defaultFees?: ProgramFees;
  tuitionFee?: number;
  registrationFee?: number;
  campusFees?: Record<string, { tuitionFee: number; registrationFee: number }>;
  /** Overrides for campuses whose fees differ from the program default. */
  feesByCampus?: Record<EntityId, ProgramFees>;
  active: boolean;
  availableEntranceIds: EntityId[];
}

export type DiscountType = 'PERCENTAGE' | 'FIXED' | 'FIXED_AMOUNT';
export type DiscountAppliesTo = 
  | 'TUITION' 
  | 'REGISTRATION' 
  | 'BOTH' 
  | 'TUITION_ONLY' 
  | 'REGISTRATION_ONLY' 
  | 'REGISTRATION_FEE_ONLY' 
  | 'MONTHLY_TUITION_ONLY' 
  | 'BOTH_REGISTRATION_AND_MONTHLY';
export type CampaignStatus = 'ACTIVE' | 'INACTIVE' | 'EXPIRED';

export interface ReferralCampaign {
  id: EntityId;
  campaignName: string;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  appliesTo: DiscountAppliesTo;
  usageLimit: number;
  usedCount: number;
  startDate: IsoDate;
  expiryDate: IsoDate;
  status: CampaignStatus;
  campusIds?: EntityId[];
  programIds?: EntityId[];
  targetStudyLevels?: StudyLevel[];
  targetPrograms?: ('DEGREE' | 'TVET' | 'SHORT_TERM' | string)[];
}

export type ApplicationStatus =
  | 'APPLICATION_STARTED'
  | 'APPLICATION_SUBMITTED'
  | 'PAYMENT_PENDING'
  | 'PAYMENT_SUBMITTED'
  | 'PAYMENT_VERIFIED'
  | 'PAYMENT_REJECTED'
  | 'REGISTRATION_CONFIRMED'
  | 'CANCELLED'
  | 'GRADUATED';

export interface FeeBreakdown {
  originalRegistrationFee: CurrencyAmount;
  originalTuitionFee: CurrencyAmount;
  originalMonthlyTuition?: CurrencyAmount;
  subtotal: CurrencyAmount;
  discountAmount: CurrencyAmount;
  discountPercentage?: number;
  appliedReferralCode?: string;
  finalTotal: CurrencyAmount;
  requiresManualPaymentReview?: boolean;
  flaggedForPaymentProcessing?: boolean;
}

export interface EmergencyContact {
  name: string;
  phone: string;
  relationship: string;
}

export interface StudentDocuments {
  photoUrl?: string;
  photoPublicId?: string;
  transcriptUrl?: string;
  transcriptPublicId?: string;
  grade12CardUrl?: string;
  grade12CardPublicId?: string;
  grade12DocumentUrl?: string;
  grade12DocumentPublicId?: string;
}

export interface RegistrationSelection {
  campusId?: EntityId;
  entranceId?: EntityId;
  entranceResult?: string;
  studyLevel?: StudyLevel;
  programId?: EntityId;
}

export interface RegistrationDraft extends RegistrationSelection {
  fullName?: string;
  phone?: string;
  residence?: string;
  referralCode?: string;
  receiptDataUrl?: string;
  referenceNumber?: string;
  grade12CompletionYear?: string;
  grade12ResultStatus?: string;
  grade12DocumentUrl?: string;
  entranceExamTaken?: 'YES' | 'NO';
  entranceExamYear?: string;
  entranceExamScore?: string | number;
}

export type StudentIDStatus =
  | 'NOT_GENERATED'
  | 'GENERATING'
  | 'ID_READY'
  | 'READY'
  | 'GENERATION_FAILED'
  | 'ACTIVE'
  | 'EXPIRED'
  | 'REVOKED'
  | 'SUSPENDED';

export interface StudentIDRecord {
  studentId: string;
  studentNumber: string;
  status: StudentIDStatus;
  photoReference?: string | null;
  logoReference?: string | null;
  stampReference?: string | null;
  signatureReference?: string | null;
  verificationToken: string;
  pdfReference?: string | null;
  generatedAt: IsoDateTime;
  expiresAt: IsoDateTime;
  revokedAt?: IsoDateTime | null;
}

export interface StudentRegistration {
  id: EntityId;
  applicationNumber: string;
  studentId?: string;
  studentIdStatus?: StudentIDStatus;
  idRecord?: StudentIDRecord;
  fullName: string;
  phone: string;
  email?: string;
  telegramUserId: string;
  telegramUsername?: string;
  residence: string;
  language: Language;
  campusId: EntityId;
  entranceId: EntityId;
  entranceResult?: string;
  studyLevel: StudyLevel;
  programId: EntityId;
  referralCode?: string;
  receiptDataUrl?: string;
  receiptPublicId?: string;
  feeBreakdown: FeeBreakdown;
  paymentStatus: PaymentStatus;
  status: ApplicationStatus;
  rejectionReason?: string;
  studentPhotoUrl?: string;
  studentPhotoPublicId?: string;
  gender?: Gender;
  birthDate?: IsoDate;
  shift?: StudyShift;
  nationalIdNumber?: string;
  grade12Result?: number | string;
  grade12CompletionYear?: string;
  grade12ResultStatus?: string;
  grade12DocumentUrl?: string;
  grade12DocumentPublicId?: string;
  entranceExamTaken?: 'YES' | 'NO';
  entranceExamYear?: string;
  entranceExamScore?: string | number;
  entranceExamVerificationStatus?: 'PENDING' | 'VERIFIED' | 'REJECTED' | string;
  emergencyContact?: EmergencyContact;
  documents?: StudentDocuments;
  charges?: StudentCharge[];
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}

// ----------------------------------------------------
// PHASE 4G: FINANCE, FEES & STUDENT FINANCIAL LEDGER
// ----------------------------------------------------

export type ChargeType = 
  | 'REGISTRATION_FEE' 
  | 'TUITION_TERM' 
  | 'TUITION_MONTHLY' 
  | 'LAB_FEE' 
  | 'RE_EXAM_FEE' 
  | 'GRADUATION_FEE' 
  | 'ID_REPLACEMENT' 
  | 'LIBRARY_FINE' 
  | 'OTHER';

export type ChargeStatus = 'PENDING' | 'PARTIALLY_PAID' | 'PAID' | 'CANCELLED';

export interface StudentCharge {
  id: EntityId;                       // e.g. "CHG-2026-1002"
  studentId: EntityId;
  campusId: EntityId;
  academicYear: string;               // e.g. "2025/2026"
  semester?: string;                  // "1" | "2" | "3" | "MONTH_1" | etc.
  chargeType: ChargeType;
  description: string;
  category?: 'RE_EXAMINATION' | 'TRANSCRIPT' | 'CERTIFICATE' | 'STUDENT_ID_REPLACEMENT' | 'LIBRARY_FINE' | 'LATE_REGISTRATION' | 'OTHER' | string;
  reason?: string;
  amount: CurrencyAmount;             // In ETB
  dueDate?: IsoDate;
  createdAt: IsoDateTime;
  createdBy: string;
  status: ChargeStatus;
  notes?: string;
}

export type AdjustmentType = 'SCHOLARSHIP_WAIVER' | 'DISCOUNT' | 'CORRECTION' | 'REFUND' | 'PENALTY';

export interface FinancialAdjustment {
  id: EntityId;                       // e.g. "ADJ-2026-5001"
  studentId: EntityId;
  campusId: EntityId;
  chargeId?: EntityId;                // Target charge if specific
  type: AdjustmentType;
  amount: CurrencyAmount;             // Positive reduces balance/obligation, negative increases
  reason: string;
  approvedBy: string;
  approvedAt: IsoDateTime;
  documentRef?: string;
  notes?: string;
}

export interface PaymentAllocation {
  id: EntityId;
  paymentId: EntityId;                // Reference to PaymentRecord.id
  chargeId: EntityId;                 // Reference to StudentCharge.id
  allocatedAmount: CurrencyAmount;
  allocatedAt: IsoDateTime;
  allocatedBy: string;
}

export type FinancialStanding = 'CLEARED' | 'OUTSTANDING_BALANCE' | 'CREDIT_SURPLUS' | 'BLOCKED_HOLD';

export interface StudentFinancialStatement {
  studentId: EntityId;
  studentName: string;
  officialStudentId: string;
  campusId: EntityId;
  programId: EntityId;
  studyLevel: string;
  totalCharges: CurrencyAmount;
  totalVerifiedPayments: CurrencyAmount;
  totalPendingPayments: CurrencyAmount;
  totalAdjustments: CurrencyAmount;
  netBalance: CurrencyAmount;         // totalCharges - totalVerifiedPayments - totalAdjustments
  financialStanding: FinancialStanding;
  charges: StudentCharge[];
  payments: PaymentRecord[];
  adjustments: FinancialAdjustment[];
  allocations: PaymentAllocation[];
  statementGeneratedAt: IsoDateTime;
}

export type StudentDocumentType =
  | 'ADMISSION_LETTER'
  | 'REGISTRATION_CERTIFICATE'
  | 'PAYMENT_RECEIPT'
  | 'OTHER';

export interface StudentDocument {
  id: EntityId;
  type: StudentDocumentType;
  title: string;
  description: string;
  issueDate: IsoDate;
  downloadUrl?: string;
}

export type PaymentMethod = 'TELEBIRR' | 'CBE_BIRR' | 'BANK_TRANSFER' | 'OTHER' | 'Telebirr' | 'CBE Birr' | 'Bank Transfer' | 'Other';

export interface PaymentRecord {
  id: EntityId;
  studentId: EntityId;
  applicationNumber: string;
  amount: CurrencyAmount;
  method: PaymentMethod;
  paymentType?: string;
  referenceNumber: string;
  transactionReference?: string;
  bankName?: string;
  paymentDate?: IsoDateTime;
  receiptUrl?: string;
  receiptPublicId?: string;
  status: PaymentStatus;
  rejectionReason?: string;
  verifiedBy?: EntityId;
  verifiedAt?: IsoDateTime;
  createdAt: IsoDateTime;
  notes?: string;
}

export type AdminRole = 'SUPER_ADMIN' | 'CAMPUS_ADMIN' | 'FINANCE_ADMIN' | 'REGISTRATION_ADMIN' | 'CONTENT_MANAGER' | 'REGISTRAR_ADMIN' | 'INSTRUCTOR';

export interface AdminUser {
  id: EntityId;
  username: string;
  fullName: string;
  role: AdminRole;
  campusId?: EntityId;
  email: string;
  telegramUserId?: string;
  /** Store hashes only; never expose this field in API responses. */
  passwordHash?: string;
}

export interface AdminSession {
  token: string;
  adminId: EntityId;
  createdAt: IsoDateTime;
  expiresAt: IsoDateTime;
}

export interface AuditLog {
  id: EntityId;
  adminId: EntityId;
  adminName: string;
  action: string;
  target: string;
  details: string;
  timestamp: IsoDateTime;
}

export interface NotificationLog {
  id: EntityId;
  studentId: EntityId;
  telegramUserId: string;
  language: Language;
  title: string;
  message: string;
  status: 'SENT' | 'FAILED';
  sentAt: IsoDateTime;
}

export type BotStep =
  | 'MAIN_MENU' | 'DRAFT_PROMPT' | 'CANCEL_CONFIRM' | 'SELECT_CAMPUS'
  | 'SELECT_ENTRANCE' | 'SELECT_STUDY_LEVEL' | 'SELECT_PROGRAM' | 'ENTER_NAME'
  | 'ENTER_PHONE' | 'ENTER_RESIDENCE' | 'PROMPT_REFERRAL' | 'ENTER_REFERRAL'
  | 'REVIEW_INFO' | 'PAYMENT_INFO' | 'UPLOAD_RECEIPT' | 'ENTER_PAYMENT_REF'
  | 'CONFIRMED' | 'EXISTING_REGISTRATION';

export interface BotButton {
  text: string;
  actionPayload?: string;
  url?: string;
  webAppUrl?: string;
}

export interface BotResponse {
  messageText: string;
  buttons?: BotButton[];
  sessionStep?: BotStep;
}

export interface BotSession {
  telegramUserId: string;
  telegramUsername?: string;
  language: Language;
  step: BotStep;
  draft: RegistrationDraft & { editingField?: keyof RegistrationDraft | string; previousStepBeforeCancel?: BotStep };
  savedDraft?: RegistrationDraft;
  stepHistory?: BotStep[];
  editingStudentId?: EntityId;
}

export interface TelegramBotLog {
  id: EntityId;
  timestamp: IsoDateTime;
  level: 'INFO' | 'WARNING' | 'ERROR';
  event: string;
  userId?: string;
  details: string;
}

export interface TelegramBotConfig {
  botToken?: string;
  webhookUrl?: string;
  webAppUrl?: string;
  customMenuButton?: string;
  isWebhookConnected?: boolean;
  lastWebhookCheck?: IsoDateTime;
  webhookStatusDetails?: string;
}

export interface TelegramHealthMetrics {
  status: 'HEALTHY' | 'DEGRADED' | 'DISCONNECTED';
  activeSessionsCount: number;
  totalMessagesProcessed: number;
  totalErrorsLogged: number;
  lastActiveAt: IsoDateTime;
  webhookPendingUpdates?: number;
}

export interface AdminQuestion {
  id: EntityId;
  telegramUserId: string;
  studentName?: string;
  language: Language;
  question: string;
  campusId?: EntityId;
  programId?: EntityId;
  status: 'PENDING' | 'ANSWERED' | 'CLOSED';
  createdAt: IsoDateTime;
  adminAnswer?: string;
  answeredBy?: EntityId;
  answeredAt?: IsoDateTime;
  isOfficialKnowledge?: boolean;
}

export interface OfficialKnowledge {
  id: EntityId;
  topic: string;
  question: string;
  answer: LocalizedText;
  createdAt: IsoDateTime;
}

export interface AdminEmailNotification {
  id: EntityId;
  studentId: EntityId;
  applicationNumber: string;
  studentName: string;
  recipients: string[];
  subject: string;
  htmlBody: string;
  textBody: string;
  sentAt: IsoDateTime;
  status: 'SENT' | 'SIMULATED' | 'FAILED';
  errorMessage?: string;
}

export interface PaymentAccount {
  accountName: string;
  accountNumber: string;
}

export interface CollegeInfoSettings {
  collegeName?: string;
  officialLogoUrl?: string;
  officialLogoPublicId?: string;
  officialStampUrl?: string;
  officialStampPublicId?: string;
  registrarSignatureUrl?: string;
  registrarSignaturePublicId?: string;
  authorizedSignatureUrl?: string;
  authorizedSignaturePublicId?: string;
  idValidityYears?: number;
  aboutUs: LocalizedText;
  vision: LocalizedText;
  mission: LocalizedText;
  accreditation: LocalizedText;
  announcement?: LocalizedText;
  mainPhone: string;
  mainEmail: string;
  adminNotificationEmails?: string[];
  website?: string;
  telegramGroup?: string;
  telegramBotUsername: string;
  /** Keep this server-side only; do not return it to browser clients. */
  telegramBotToken?: string;
  telegramWebAppUrl?: string;
  customMenuButton?: string;
  paymentAccounts: {
    telebirr: PaymentAccount;
    cbe: PaymentAccount;
    awash: PaymentAccount;
  };
}

export type ContentStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export interface NewsArticle {
  id: EntityId;
  title: string;
  slug: string;
  summary: string;
  content: string;
  imageUrl?: string;
  imagePublicId?: string;
  status: ContentStatus;
  published: boolean;
  featured: boolean;
  publishedAt?: IsoDateTime;
  authorId?: string;
  campusId?: string;
  category?: string;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}

export interface CollegeEvent {
  id: EntityId;
  title: string;
  slug: string;
  description: string;
  eventDate: IsoDate;
  startTime?: string;
  endTime?: string;
  location: string;
  campusId?: string;
  organizer?: string;
  imageUrl?: string;
  imagePublicId?: string;
  status: ContentStatus;
  published: boolean;
  featured: boolean;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}

export interface Announcement {
  id: EntityId;
  title: string;
  content: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: ContentStatus;
  published: boolean;
  startDate?: IsoDate;
  expiryDate?: IsoDate;
  campusId?: string;
  category?: string;
  imageUrl?: string;
  imagePublicId?: string;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}

export type MediaCategory =
  | 'Logo'
  | 'Graduation'
  | 'Campus'
  | 'Students'
  | 'Events'
  | 'News'
  | 'Programs'
  | 'Facilities'
  | 'Community'
  | 'Gallery';

export interface MediaItem {
  id: EntityId;
  title: string;
  url: string;
  publicId?: string;
  category: MediaCategory;
  mimeType?: string;
  size?: number;
  uploadedBy?: string;
  createdAt: IsoDateTime;
}

export interface HomepageContent {
  announcementBar: {
    enabled: boolean;
    text: LocalizedText;
    linkUrl?: string;
    badgeText?: LocalizedText;
  };
  hero: {
    badgeText: LocalizedText;
    title: LocalizedText;
    subtitle: LocalizedText;
    heroImageUrl: string;
    primaryCtaText: LocalizedText;
    primaryCtaLink: string;
    secondaryCtaText: LocalizedText;
    secondaryCtaLink: string;
  };
  accreditation: {
    title: LocalizedText;
    body: LocalizedText;
    badgeText: LocalizedText;
  };
  stats: Array<{
    id: string;
    value: string;
    label: LocalizedText;
    iconName?: string;
  }>;
  welcome: {
    title: LocalizedText;
    message: LocalizedText;
    quote: LocalizedText;
    authorName: string;
    authorTitle: LocalizedText;
    authorPhotoUrl: string;
  };
  showcaseSection: {
    title: LocalizedText;
    subtitle: LocalizedText;
  };
  finalCta: {
    title: LocalizedText;
    subtitle: LocalizedText;
    buttonText: LocalizedText;
    buttonLink: string;
  };
}

// Registrar / Academic Results System Types
export type ProgramCalculationType = 'DEGREE_CREDIT_HOUR' | 'TVET_TIME_BASED' | 'SHORT_TERM';

export interface Course {
  id: EntityId;
  code: string;
  name: string;
  creditHours: number;
  programId: EntityId;
  department: string;
  academicYear: string;
  yearLevel: number;
  semester: string;
}

export interface TVETModule {
  id: EntityId;
  code: string;
  name: string;
  theoryHours: number;
  practicalHours: number;
  ojtHours: number; // Workplace/OJT Hours
  totalHours: number; // Theory + Practical + OJT
  level: number; // e.g. 2, 3, 4
  programId: EntityId;
  trainingPeriod: string; // e.g. "Year 1 Semester 1"
}

export type ResultStatus = 'DRAFT' | 'SUBMITTED' | 'REVIEW' | 'VERIFIED' | 'APPROVED' | 'PUBLISHED' | 'REJECTED' | 'CORRECTED' | 'CANCELLED';

export type CourseRegistrationStatus = 'REGISTERED' | 'DROPPED' | 'COMPLETED' | 'WITHDRAWN';

export interface CourseRegistration {
  id: EntityId;
  studentId: string;
  courseId: EntityId;
  sectionId?: EntityId;
  academicYear: string;
  semester: string;
  campusId: EntityId;
  status: CourseRegistrationStatus;
  registeredAt: IsoDateTime;
}

export type AssessmentType = 'QUIZ' | 'ASSIGNMENT' | 'MIDTERM' | 'FINAL' | 'PRACTICAL' | 'OTHER';

export interface AssessmentComponent {
  id: EntityId;
  courseId: EntityId;
  sectionId?: EntityId;
  name: string;
  type: AssessmentType;
  maxScore: number;
  weight: number; // e.g. 30 for 30%
  academicYear: string;
  semester: string;
  createdBy: string;
  createdAt: IsoDateTime;
}

export interface AssessmentScore {
  id: EntityId;
  assessmentComponentId: EntityId;
  studentId: string;
  sectionId?: EntityId;
  score: number;
  status: ResultStatus;
  updatedBy: string;
  updatedAt: IsoDateTime;
}

export interface CourseResult {
  id: EntityId;
  studentId: string;
  courseId: EntityId;
  mark: number;
  letterGrade: string;
  gradePoint: number;
  creditHours: number;
  weightedGradePoint: number;
  status: ResultStatus;
  academicYear: string;
  semester: string;
  updatedBy?: string;
  updatedAt?: IsoDateTime;
}

export interface TVETModuleResult {
  id: EntityId;
  studentId: string;
  moduleId: EntityId;
  theoryHours: number;
  practicalHours: number;
  ojtHours: number;
  totalHours: number;
  competencyScore?: number;
  resultStatus: 'COMPETENT' | 'NOT_YET_COMPETENT' | 'PASS' | 'FAIL';
  status: ResultStatus;
  academicYear: string;
  semesterOrPeriod: string;
  updatedBy?: string;
  updatedAt?: IsoDateTime;
}

export interface SemesterResult {
  id: EntityId;
  studentId: string;
  academicYear: string;
  semester: string;
  gpa: number; // SGPA
  cgpa: number; // CGPA
  totalCredits: number;
  academicStatus: 'PASS' | 'PROBATION' | 'WARNING' | 'DISMISSED' | string;
  status: 'DRAFT' | 'REVIEW' | 'APPROVED';
  generatedAt: IsoDateTime;
  approvedBy?: string;
}

export interface CumulativeResult {
  id: EntityId;
  studentId: string;
  totalAccumulatedCredits: number;
  totalAccumulatedWeightedPoints: number;
  cgpa: number;
  status: 'ACTIVE' | 'GRADUATED' | 'DISMISSED' | 'PROBATION';
  graduationApproved?: boolean;
  graduationApprovedBy?: string;
  graduationDate?: IsoDate;
}

export interface GradeScale {
  id: EntityId;
  letter: string;
  minMark: number;
  maxMark: number;
  gradePoint: number;
  description: string;
  status: 'PASS' | 'CONDITIONAL' | 'FAIL';
}

export interface ResultImport {
  id: EntityId;
  filename: string;
  importedAt: IsoDateTime;
  importedBy: string;
  status: 'PENDING_PREVIEW' | 'APPROVED' | 'REJECTED';
  recordCount: number;
  programId: EntityId;
  academicYear: string;
  semester: string;
  previewRows: any[];
  errors: string[];
  warnings: string[];
}

export type OfficialDocumentType = 
  | 'GRADUATION_CERTIFICATE' 
  | 'TRANSCRIPT' 
  | 'SEMESTER_GRADE_REPORT' 
  | 'ENROLLMENT_VERIFICATION_LETTER' 
  | 'GRADUATION_SUMMARY';

export type AcademicDocumentStatus = 'ACTIVE' | 'SUPERSEDED' | 'CANCELLED';

export interface AcademicDocument {
  id: EntityId; // Document Number e.g. DOC-2026-001001
  studentId: string;
  documentType: OfficialDocumentType;
  academicYear?: string;
  semester?: string;
  version: number;
  generatedAt: IsoDateTime;
  approvedBy: string;
  verificationCode: string;
  status: AcademicDocumentStatus;
  metadata: any; // Frozen snapshot of course results & calculations
  documentHash?: string; // SHA-256 cryptographic digest
  revocationReason?: string;
  revokedBy?: string;
  revokedAt?: IsoDateTime;
  issuingCampusId?: string;
}

export type DocumentRequestStatus = 'PENDING' | 'APPROVED' | 'ISSUED' | 'REJECTED';

export interface DocumentRequest {
  id: EntityId;
  studentId: string;
  studentName: string;
  documentType: OfficialDocumentType;
  purpose: string;
  status: DocumentRequestStatus;
  requestedAt: IsoDateTime;
  processedAt?: IsoDateTime;
  processedBy?: string;
  rejectionReason?: string;
}

// Phase 4A: Instructor, Class Sections & Attendance Models
export type InstructorStatus = 'ACTIVE' | 'ON_LEAVE' | 'INACTIVE';

export interface Instructor {
  id: EntityId;
  staffId: string; // e.g. "EMP-2026-001"
  fullName: string;
  email: string;
  phone: string;
  campusId: EntityId | 'ALL_CAMPUSES';
  department: string;
  qualification: string;
  status: InstructorStatus;
  specialization?: string;
  assignedCourseIds?: EntityId[];
  createdAt: IsoDateTime;
  updatedAt?: IsoDateTime;
}

export type SectionStatus = 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';

export interface AcademicClassSection {
  id: EntityId;
  sectionCode: string; // e.g. "ACCT101-A", "CS311-DD"
  courseId: EntityId;
  courseCode: string;
  courseName: string;
  campusId: EntityId;
  academicYear: string;
  semester: string;
  instructorId: EntityId;
  instructorName: string;
  room?: string;
  schedule?: string; // e.g. "Mon / Wed 09:00 AM - 11:30 AM"
  capacity?: number;
  enrolledStudentIds: string[]; // Canonical student IDs / Application numbers
  status: SectionStatus;
  createdAt: IsoDateTime;
  updatedAt?: IsoDateTime;
}

export type AttendanceSessionStatus = 'OPEN' | 'SUBMITTED' | 'LOCKED';

export interface AttendanceSession {
  id: EntityId;
  sectionId: EntityId;
  courseId: EntityId;
  courseCode: string;
  courseName: string;
  campusId: EntityId;
  academicYear: string;
  semester: string;
  instructorId: EntityId;
  instructorName: string;
  sessionDate: IsoDate; // YYYY-MM-DD
  timeSlot: string; // e.g. "09:00 AM - 11:30 AM"
  topic?: string;
  room?: string;
  qrCodeToken?: string;
  qrCodeActive: boolean;
  status: AttendanceSessionStatus;
  totalEnrolled: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  excusedCount: number;
  createdAt: IsoDateTime;
  submittedAt?: IsoDateTime;
  submittedBy?: string;
}

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';

export interface AttendanceRecord {
  id: EntityId;
  sessionId: EntityId;
  sectionId: EntityId;
  studentId: string;
  studentName: string;
  studentAppNumber?: string;
  sessionDate?: string;
  status: AttendanceStatus;
  checkInTime?: string;
  markedBy: string;
  remarks?: string;
  createdAt: IsoDateTime;
  updatedAt?: IsoDateTime;
}

export interface StudentAttendanceSummary {
  studentId: string;
  studentName: string;
  studentAppNumber?: string;
  campusId: string;
  programId?: string;
  totalSessions: number;
  presentSessions: number;
  absentSessions: number;
  lateSessions: number;
  excusedSessions: number;
  attendancePercentage: number;
  statusTier: 'OPTIMAL' | 'WARNING' | 'CRITICAL';
  lastAttended?: string;
}

// Phase 4B: Timetable, Physical Rooms & Instructor Workload Models
export type RoomType = 
  | 'CLASSROOM' 
  | 'LABORATORY' 
  | 'COMPUTER_LAB' 
  | 'LECTURE_HALL' 
  | 'WORKSHOP' 
  | 'OFFICE' 
  | 'OTHER';

export interface AcademicRoom {
  id: EntityId;
  code: string; // e.g. "DD-H301", "NK-R104"
  name: string; // e.g. "Hall 301 - Main Lecture Amphitheater"
  campusId: EntityId;
  building?: string;
  floor?: string;
  capacity: number;
  type: RoomType;
  active: boolean;
  facilities?: string[];
  createdAt: IsoDateTime;
  updatedAt?: IsoDateTime;
}

export type DayOfWeek = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';

export type TimetableStatus = 'ACTIVE' | 'CANCELLED' | 'SUSPENDED';

export interface TimetableEntry {
  id: EntityId;
  campusId: EntityId;
  academicYear: string; // e.g. "2025/2026"
  semester: string; // e.g. "1" or "2"
  sectionId: EntityId;
  sectionCode: string;
  courseId: EntityId;
  courseCode: string;
  courseName: string;
  instructorId: EntityId;
  instructorName: string;
  roomId: EntityId;
  roomCode?: string;
  roomName: string;
  dayOfWeek: DayOfWeek;
  startTime: string; // 24-hr e.g. "08:30" or display e.g. "08:30 AM"
  endTime: string; // 24-hr e.g. "11:00" or display e.g. "11:00 AM"
  status: TimetableStatus;
  remarks?: string;
  createdAt: IsoDateTime;
  updatedAt?: IsoDateTime;
}

export interface InstructorWorkloadSummary {
  instructorId: EntityId;
  staffId: string;
  instructorName: string;
  email: string;
  phone: string;
  campusId: EntityId;
  department: string;
  qualification: string;
  status: InstructorStatus;
  assignedCoursesCount: number;
  assignedCourses: { courseId: string; code: string; name: string; creditHours: number }[];
  assignedSectionsCount: number;
  assignedSections: { sectionId: string; sectionCode: string; campusId: string; enrolledCount: number }[];
  teachingDays: DayOfWeek[];
  teachingDaysCount: number;
  weeklyTeachingMinutes: number;
  weeklyTeachingHours: number;
  totalCreditHours: number;
  policyComplianceStatus: 'REQUIRES POLICY CONFIRMATION';
  policyNote: string;
}

// Phase 4C: Institutional Notifications & Communication Hub Models
export type NotificationType =
  | 'GENERAL_ANNOUNCEMENT'
  | 'ADMISSION_UPDATE'
  | 'APPLICATION_STATUS'
  | 'PAYMENT_CONFIRMATION'
  | 'PAYMENT_REJECTION'
  | 'PAYMENT_REMINDER'
  | 'ADMISSION_APPROVAL'
  | 'ADMISSION_REJECTION'
  | 'REGISTRATION_REMINDER'
  | 'CLASS_SCHEDULE'
  | 'TIMETABLE_CHANGE'
  | 'ATTENDANCE_WARNING'
  | 'GRADE_PUBLISHED'
  | 'EXAM_ANNOUNCEMENT'
  | 'REGISTRAR_NOTICE'
  | 'DOCUMENT_READY'
  | 'SYSTEM_NOTICE'
  | 'LMS_COURSE_ANNOUNCEMENT'
  | 'LMS_ASSIGNMENT_POSTED'
  | 'LMS_SUBMISSION_GRADED';

export type NotificationPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';

export type NotificationAudienceType =
  | 'ALL_STUDENTS'
  | 'ALL_INSTRUCTORS'
  | 'CAMPUS'
  | 'PROGRAM'
  | 'SECTION'
  | 'INDIVIDUAL_STUDENT'
  | 'INDIVIDUAL_INSTRUCTOR'
  | 'ADMIN_USERS'
  | 'ROLE';

export type NotificationChannel = 'IN_APP' | 'TELEGRAM' | 'EMAIL' | 'SMS';

export type NotificationDeliveryStatus =
  | 'DRAFT'
  | 'SCHEDULED'
  | 'QUEUED'
  | 'SENDING'
  | 'SENT'
  | 'PARTIALLY_SENT'
  | 'FAILED'
  | 'CANCELLED'
  | 'PROVIDER_NOT_CONFIGURED';

export interface ChannelDeliveryDetail {
  channel: NotificationChannel;
  status: NotificationDeliveryStatus;
  detail?: string;
  sentCount?: number;
  failedCount?: number;
}

export interface InstitutionalNotification {
  id: EntityId;
  type: NotificationType;
  title: string;
  message: string;
  priority: NotificationPriority;
  audienceType: NotificationAudienceType;
  audienceIds?: string[];
  campusId?: EntityId;
  programId?: EntityId;
  sectionId?: EntityId;
  studentId?: EntityId;
  instructorId?: EntityId;
  targetRole?: AdminRole;
  channels: NotificationChannel[];
  status: NotificationDeliveryStatus;
  targetCount: number;
  sentCount: number;
  failedCount: number;
  deliveryDetails?: ChannelDeliveryDetail[];
  scheduledAt?: IsoDateTime;
  sentAt?: IsoDateTime;
  createdBy: string;
  createdByName?: string;
  createdAt: IsoDateTime;
  updatedAt?: IsoDateTime;
}

export interface NotificationRecipient {
  id: EntityId;
  notificationId: EntityId;
  recipientId: string; // studentId / applicationNumber / instructorId / adminId
  recipientType: 'STUDENT' | 'INSTRUCTOR' | 'ADMIN';
  recipientName?: string;
  status: 'UNREAD' | 'READ';
  readAt?: IsoDateTime;
  createdAt: IsoDateTime;
}

// Phase 4E: Student Academic Progression, Graduation, Clearance & Completion Models
export type ClearanceCategory = 'LIBRARY' | 'FINANCE' | 'ACADEMIC' | 'PROPERTY' | 'ADMINISTRATION';
export type ClearanceItemStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'RETURNED';

export interface ClearanceItem {
  id: EntityId;
  category: ClearanceCategory;
  categoryLabel: string;
  status: ClearanceItemStatus;
  remarks?: string;
  updatedBy?: string;
  updatedAt?: IsoDateTime;
}

export type GraduationClearanceStatus = 'PENDING' | 'IN_PROGRESS' | 'CLEARED' | 'REJECTED';

export interface GraduationClearance {
  id: EntityId;
  studentId: string;
  campusId: EntityId;
  programId: EntityId;
  academicYear: string;
  status: GraduationClearanceStatus;
  requestedAt: IsoDateTime;
  updatedAt: IsoDateTime;
  items: ClearanceItem[];
}

export type AcademicStanding = 'GOOD_STANDING' | 'ACADEMIC_WARNING' | 'ACADEMIC_PROBATION' | 'AT_RISK' | 'COMPLETION_PENDING' | 'GRADUATION_ELIGIBLE' | 'GRADUATED';

export type GraduationEligibilityStatus = 'NOT_ELIGIBLE' | 'ELIGIBLE_PENDING_CLEARANCE' | 'CLEARANCE_IN_PROGRESS' | 'CLEARED_FOR_GRADUATION' | 'GRADUATED';

export interface GraduationRecord {
  id: EntityId;
  studentId: string;
  programId: EntityId;
  campusId: EntityId;
  academicYear: string;
  graduationDate: IsoDate;
  cgpa: number;
  totalCreditsCompleted: number;
  degreeClass?: string;
  status: 'APPROVED' | 'REVOKED';
  approvedBy: string;
  approvedAt: IsoDateTime;
  remarks?: string;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}

export interface StudentAcademicProgress {
  studentId: string;
  studentName: string;
  applicationNumber: string;
  programId: EntityId;
  programName: string;
  campusId: EntityId;
  studyLevel: string;
  totalRegisteredCredits: number;
  totalCompletedCredits: number;
  totalPassedCredits: number;
  totalFailedCredits: number;
  totalIncompleteCredits: number;
  totalRepeatedCourses: number;
  requiredCredits: number;
  remainingCredits: number;
  requiredCoursesCount: number;
  requiredCoursesCompletedCount: number;
  requiredCoursesRemainingCount: number;
  sgpa: number;
  cgpa: number;
  academicStanding: AcademicStanding;
  eligibilityStatus: GraduationEligibilityStatus;
  ineligibilityReasons: string[];
  completedCourses: Array<{
    courseId: string;
    code: string;
    name: string;
    creditHours: number;
    grade: string;
    gradePoint: number;
    academicYear: string;
    semester: string;
  }>;
  remainingCourses: Array<{
    courseId: string;
    code: string;
    name: string;
    creditHours: number;
  }>;
  failedCourses: Array<{
    courseId: string;
    code: string;
    name: string;
    creditHours: number;
    grade: string;
  }>;
  repeatedCourses: Array<{
    courseId: string;
    code: string;
    name: string;
    attemptsCount: number;
    latestGrade: string;
    bestGrade: string;
  }>;
}

// ==========================================
// Phase 4H: Institutional LMS & Digital Academic Resource Hub Models
// ==========================================

export type LMSResourceCategory = 
  | 'SYLLABUS' 
  | 'LECTURE_SLIDES' 
  | 'READING_MATERIAL' 
  | 'REFERENCE_BOOK' 
  | 'LAB_MANUAL' 
  | 'PAST_EXAM' 
  | 'ASSIGNMENT_GUIDE' 
  | 'OTHER';

export interface LMSCourseResource {
  id: EntityId;
  courseId: EntityId;
  courseCode: string;
  courseName: string;
  sectionId?: EntityId;
  sectionCode?: string;
  campusId: EntityId;
  academicYear: string;
  semester: string;
  instructorId: EntityId;
  instructorName: string;
  title: string;
  description?: string;
  category: LMSResourceCategory;
  fileUrl: string;
  fileName: string;
  fileSize?: number;
  fileType?: string;
  isPublished: boolean;
  downloadsCount: number;
  createdAt: IsoDateTime;
  updatedAt?: IsoDateTime;
}

export interface LMSCourseAnnouncement {
  id: EntityId;
  courseId: EntityId;
  courseCode: string;
  courseName: string;
  sectionId?: EntityId;
  sectionCode?: string;
  campusId: EntityId;
  academicYear: string;
  semester: string;
  instructorId: EntityId;
  instructorName: string;
  title: string;
  content: string;
  isPinned?: boolean;
  priority: 'NORMAL' | 'URGENT' | 'HIGH';
  createdAt: IsoDateTime;
  updatedAt?: IsoDateTime;
}

export interface LMSAssignment {
  id: EntityId;
  sectionId: EntityId;
  sectionCode: string;
  courseId: EntityId;
  courseCode: string;
  courseName: string;
  campusId: EntityId;
  academicYear: string;
  semester: string;
  instructorId: EntityId;
  instructorName: string;
  title: string;
  instructions: string;
  maxScore: number;
  dueDate: IsoDateTime;
  allowLateSubmissions: boolean;
  attachmentUrl?: string;
  attachmentFileName?: string;
  status: 'DRAFT' | 'PUBLISHED' | 'CLOSED';
  createdAt: IsoDateTime;
  updatedAt?: IsoDateTime;
}

export interface LMSAssignmentSubmission {
  id: EntityId;
  assignmentId: EntityId;
  sectionId: EntityId;
  courseId: EntityId;
  studentId: string;
  studentName: string;
  studentAppNumber?: string;
  submissionText?: string;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  submittedAt: IsoDateTime;
  status: 'SUBMITTED' | 'LATE' | 'GRADED' | 'RETURNED';
  score?: number;
  feedbackRemarks?: string;
  gradedBy?: EntityId;
  gradedByName?: string;
  gradedAt?: IsoDateTime;
}

export type DigitalLibraryCategory = 
  | 'COMPUTER_SCIENCE' 
  | 'BUSINESS' 
  | 'HEALTH_SCIENCE' 
  | 'TVET' 
  | 'LAW' 
  | 'GENERAL_EDUCATION' 
  | 'PAST_EXAMS';

export interface DigitalLibraryResource {
  id: EntityId;
  title: string;
  author: string;
  category: DigitalLibraryCategory;
  edition?: string;
  publicationYear?: number;
  pages?: number;
  isbn?: string;
  format: 'PDF' | 'EPUB' | 'DOCUMENT' | 'LINK';
  fileUrl: string;
  coverUrl?: string;
  description: string;
  targetPrograms?: string[];
  downloadsCount: number;
  active: boolean;
  uploadedBy: string;
  createdAt: IsoDateTime;
  updatedAt?: IsoDateTime;
}

// ----------------------------------------------------
// ASSET & MATERIAL MANAGEMENT DOMAIN MODELS
// ----------------------------------------------------

export type AssetCategory =
  | 'FURNITURE'
  | 'IT_EQUIPMENT'
  | 'ELECTRONICS'
  | 'LAB_EQUIPMENT'
  | 'TEACHING_AID'
  | 'MEDICAL_EQUIPMENT'
  | 'NETWORKING'
  | 'OFFICE_EQUIPMENT'
  | 'VEHICLE'
  | 'OTHER';

export type AssetCondition =
  | 'NEW'
  | 'EXCELLENT'
  | 'GOOD'
  | 'FAIR'
  | 'DAMAGED'
  | 'UNDER_REPAIR'
  | 'LOST'
  | 'MISSING'
  | 'DISPOSED';

export type AssetStatus =
  | 'IN_STORE'
  | 'IN_USE'
  | 'TRANSFERRED'
  | 'UNDER_REPAIR'
  | 'DAMAGED'
  | 'LOST'
  | 'DISPOSED'
  | 'INACTIVE';

export interface FixedAsset {
  id: EntityId;
  assetCode: string; // e.g. "OLB-NK-CHR-001", "OLB-DD-PC-012"
  assetName: string;
  category: AssetCategory;
  description: string;
  campusId: EntityId;
  campusName?: string;
  departmentId: string;
  departmentName?: string;
  location: string; // e.g. "Hall 301", "Lab 2", "Registrar Office", "Central Store"
  building?: string;
  floor?: string;
  roomNumber?: string;
  responsiblePersonId?: string;
  responsiblePersonName: string;
  responsiblePersonRole?: string;
  responsiblePersonPhone?: string;
  status: AssetStatus;
  condition: AssetCondition;
  acquisitionDate: IsoDate;
  quantity?: number; // Defaults to 1 for serialized assets
  serialNumber?: string;
  model?: string;
  manufacturer?: string;
  supplier?: string;
  purchaseInvoiceNumber?: string;
  estimatedCostETB?: number;
  notes?: string;
  attachmentUrl?: string;
  qrCodeData?: string;
  createdBy: string;
  createdAt: IsoDateTime;
  updatedBy: string;
  updatedAt: IsoDateTime;
}

export interface AssetTransferRecord {
  id: EntityId;
  assetId: EntityId;
  assetCode: string;
  assetName: string;
  fromCampusId: EntityId;
  fromCampusName: string;
  toCampusId: EntityId;
  toCampusName: string;
  fromDepartment: string;
  toDepartment: string;
  fromLocation: string;
  toLocation: string;
  previousResponsiblePersonId?: string;
  previousResponsiblePersonName: string;
  newResponsiblePersonId?: string;
  newResponsiblePersonName: string;
  newResponsiblePersonRole?: string;
  transferDate: IsoDateTime;
  reason: string;
  authorizedBy: string;
  recordedBy: string;
  notes?: string;
  createdAt: IsoDateTime;
}

export interface AssetMaintenanceRecord {
  id: EntityId;
  assetId: EntityId;
  assetCode: string;
  assetName: string;
  campusId: EntityId;
  campusName?: string;
  type: 'REPAIR' | 'DAMAGE' | 'LOSS' | 'DISPOSAL' | 'CONDITION_CHANGE';
  previousCondition: AssetCondition;
  newCondition: AssetCondition;
  previousStatus: AssetStatus;
  newStatus: AssetStatus;
  reportedBy: string;
  responsiblePersonName?: string;
  incidentDate: IsoDate;
  description: string;
  repairDetails?: string;
  technicianOrVendor?: string;
  repairCostETB?: number;
  resolutionDate?: IsoDate;
  notes?: string;
  recordedBy: string;
  createdAt: IsoDateTime;
}

export type MaterialCategory =
  | 'STATIONERY'
  | 'PRINTING_SUPPLIES'
  | 'OFFICE_SUPPLIES'
  | 'CLEANING_HYGIENE'
  | 'LAB_CONSUMABLES'
  | 'MEDICAL_SUPPLIES'
  | 'ELECTRICAL_HARDWARE'
  | 'TEACHING_SUPPLIES'
  | 'OTHER';

export type MaterialUnit =
  | 'PIECE'
  | 'BOX'
  | 'REAM'
  | 'PACK'
  | 'BOTTLE'
  | 'LITER'
  | 'KG'
  | 'PAIR'
  | 'SET'
  | 'ROLL'
  | 'DOZEN'
  | 'OTHER';

export interface ConsumableMaterial {
  id: EntityId;
  materialCode: string; // e.g. "MAT-NK-PPR-001", "MAT-DD-TNR-002"
  materialName: string;
  category: MaterialCategory;
  unit: MaterialUnit | string;
  campusId: EntityId;
  campusName?: string;
  storageLocation: string; // e.g. "Main Store Room Shelf 3"
  minimumStockLevel: number;
  currentBalance: number;
  description?: string;
  supplier?: string;
  unitCostETB?: number;
  notes?: string;
  createdBy: string;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}

export type StockTransactionType =
  | 'RECEIVE'
  | 'ISSUE'
  | 'RETURN'
  | 'TRANSFER_IN'
  | 'TRANSFER_OUT'
  | 'ADJUSTMENT_IN'
  | 'ADJUSTMENT_OUT'
  | 'DAMAGE'
  | 'LOSS'
  | 'DISPOSAL';

export interface StockTransaction {
  id: EntityId;
  materialId: EntityId;
  materialCode: string;
  materialName: string;
  campusId: EntityId;
  campusName?: string;
  transactionType: StockTransactionType;
  quantity: number;
  unit: string;
  balanceBefore: number;
  balanceAfter: number;
  department?: string;
  recipientName?: string;
  recipientRole?: string;
  responsiblePerson?: string;
  purpose?: string;
  sourceOrSupplier?: string;
  referenceNumber?: string; // e.g. GRN-2026-001, ISS-2026-042
  recordedBy: string;
  authorizedBy?: string;
  transactionDate: IsoDateTime;
  notes?: string;
  createdAt: IsoDateTime;
}

export interface ResponsiblePerson {
  id: EntityId;
  fullName: string;
  staffId?: string;
  campusId: EntityId;
  campusName?: string;
  department: string;
  role: string;
  phone: string;
  email?: string;
  isStoreKeeper?: boolean;
  isCustodian?: boolean;
  active: boolean;
  createdAt: IsoDateTime;
}

export interface AssetLocation {
  id: EntityId;
  code: string;
  name: string;
  campusId: EntityId;
  campusName?: string;
  building?: string;
  floor?: string;
  roomOrArea: string;
  type: 'OFFICE' | 'CLASSROOM' | 'LAB' | 'STORE' | 'LIBRARY' | 'AUDITORIUM' | 'CORRIDOR' | 'OTHER';
  description?: string;
  active: boolean;
  createdAt: IsoDateTime;
}

export interface AssetDashboardStats {
  totalFixedAssets: number;
  totalConsumableItems: number;
  totalStockUnits: number;
  assetsInUse: number;
  assetsInStore: number;
  assetsUnderRepair: number;
  assetsDamaged: number;
  assetsLost: number;
  lowStockItemsCount: number;
  outOfStockItemsCount: number;
  totalTransfersCount: number;
  totalStockTransactionsCount: number;
  recentTransfers: AssetTransferRecord[];
  recentStockTransactions: StockTransaction[];
  recentIncidents: AssetMaintenanceRecord[];
  lowStockAlerts: ConsumableMaterial[];
}

export type AssetTransfer = AssetTransferRecord;
export type AssetMaintenanceLog = AssetMaintenanceRecord;
export type ConsumableCategory = MaterialCategory;

// Master Data Management Types
export interface MasterCategory {
  id: EntityId;
  code: string;
  name: string;
  type: 'ASSET' | 'MATERIAL' | 'BOTH';
  description?: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: IsoDateTime;
  updatedAt?: IsoDateTime;
}

export interface MasterAssetType {
  id: EntityId;
  code: string;
  name: string;
  categoryId: string;
  categoryName?: string;
  type: 'FIXED_ASSET' | 'CONSUMABLE_MATERIAL';
  unit?: string;
  minimumStockLevel?: number;
  description?: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: IsoDateTime;
  updatedAt?: IsoDateTime;
}

export interface MasterDepartment {
  id: EntityId;
  code: string;
  name: string;
  campusId: EntityId;
  campusName?: string;
  description?: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: IsoDateTime;
  updatedAt?: IsoDateTime;
}

export interface MasterBuilding {
  id: EntityId;
  code: string;
  name: string;
  campusId: EntityId;
  campusName?: string;
  description?: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: IsoDateTime;
  updatedAt?: IsoDateTime;
}

export interface MasterFloor {
  id: EntityId;
  code: string;
  name: string;
  buildingId?: string;
  buildingName?: string;
  campusId?: EntityId;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: IsoDateTime;
  updatedAt?: IsoDateTime;
}

export interface MasterUnit {
  id: EntityId;
  code: string;
  name: string;
  description?: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: IsoDateTime;
  updatedAt?: IsoDateTime;
}

export interface MasterCondition {
  id: EntityId;
  code: string;
  name: string;
  description?: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: IsoDateTime;
  updatedAt?: IsoDateTime;
}

export interface MasterStatusItem {
  id: EntityId;
  code: string;
  name: string;
  category: 'ASSET_STATUS' | 'MATERIAL_STATUS';
  description?: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: IsoDateTime;
  updatedAt?: IsoDateTime;
}

export interface MasterDataPayload {
  categories: MasterCategory[];
  assetTypes: MasterAssetType[];
  campuses: Campus[];
  departments: MasterDepartment[];
  buildings: MasterBuilding[];
  floors: MasterFloor[];
  rooms: AssetLocation[];
  units: MasterUnit[];
  responsiblePersons: ResponsiblePerson[];
  conditions: MasterCondition[];
  statuses: MasterStatusItem[];
}

// Student Record Correction & Void Types
export interface StudentCorrectionAudit {
  studentId: string;
  applicationNumber: string;
  field: string;
  oldValue: any;
  newValue: any;
  reason: string;
  performedBy: string;
  role: string;
  timestamp: IsoDateTime;
}
