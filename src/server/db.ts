import fs from 'fs';
import path from 'path';
import { saveToFirestore, loadFromFirestore } from './firebase';
import {
  AdminEmailNotification,
  AdminQuestion,
  AdminSession,
  AdminUser,
  AuditLog,
  Campus,
  CollegeInfoSettings,
  Entrance,
  FeeBreakdown,
  NotificationLog,
  OfficialKnowledge,
  PaymentRecord,
  Program,
  ReferralCampaign,
  StudentRegistration,
  TelegramBotConfig,
  TelegramBotLog,
  BotSession,
  NewsArticle,
  CollegeEvent,
  Announcement,
  HomepageContent,
  MediaItem,
  Course,
  TVETModule,
  CourseResult,
  TVETModuleResult,
  SemesterResult,
  CumulativeResult,
  GradeScale,
  ResultImport,
  AcademicDocument,
  Instructor,
  AcademicClassSection,
  AttendanceSession,
  AttendanceRecord,
  AcademicRoom,
  TimetableEntry,
  InstitutionalNotification,
  NotificationRecipient,
  CourseRegistration,
  AssessmentComponent,
  AssessmentScore,
  GraduationClearance,
  GraduationRecord,
  DocumentRequest,
  StudentCharge,
  FinancialAdjustment,
  PaymentAllocation,
  LMSCourseResource,
  LMSCourseAnnouncement,
  LMSAssignment,
  LMSAssignmentSubmission,
  DigitalLibraryResource,
  FixedAsset,
  AssetTransferRecord,
  AssetMaintenanceRecord,
  ConsumableMaterial,
  StockTransaction,
  AssetLocation,
  ResponsiblePerson,
  MasterCategory,
  MasterAssetType,
  MasterDepartment,
  MasterBuilding,
  MasterFloor,
  MasterUnit,
  MasterCondition,
  MasterStatusItem
} from '../types';
import {
  initialFixedAssets,
  initialConsumableMaterials,
  initialStockTransactions,
  initialAssetTransfers,
  initialAssetMaintenanceLogs,
  initialAssetLocations,
  initialResponsiblePersons
} from './assetEngine';
import {
  initialMasterCategories,
  initialMasterAssetTypes,
  initialMasterDepartments,
  initialMasterBuildings,
  initialMasterFloors,
  initialMasterUnits,
  initialMasterConditions,
  initialMasterStatuses
} from './masterDataDefaults';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

export interface DatabaseSchema {
  campuses: Campus[];
  entrances: Entrance[];
  programs: Program[];
  referralCampaigns: ReferralCampaign[];
  students: StudentRegistration[];
  payments: PaymentRecord[];
  adminUsers: AdminUser[];
  adminSessions: AdminSession[];
  auditLogs: AuditLog[];
  notifications: NotificationLog[];
  telegramLogs?: TelegramBotLog[];
  telegramBotConfig?: TelegramBotConfig;
  adminEmailNotifications: AdminEmailNotification[];
  adminQuestions: AdminQuestion[];
  officialKnowledge: OfficialKnowledge[];
  settings: CollegeInfoSettings;
  botSessions?: BotSession[];
  news: NewsArticle[];
  events: CollegeEvent[];
  announcements: Announcement[];
  homepage: HomepageContent;
  mediaLibrary: MediaItem[];
  courses?: Course[];
  tvetModules?: TVETModule[];
  courseRegistrations?: CourseRegistration[];
  assessmentComponents?: AssessmentComponent[];
  assessmentScores?: AssessmentScore[];
  courseResults?: CourseResult[];
  tvetModuleResults?: TVETModuleResult[];
  semesterResults?: SemesterResult[];
  cumulativeResults?: CumulativeResult[];
  gradeScales?: GradeScale[];
  resultImports?: ResultImport[];
  academicDocuments?: AcademicDocument[];
  instructors?: Instructor[];
  classSections?: AcademicClassSection[];
  attendanceSessions?: AttendanceSession[];
  attendanceRecords?: AttendanceRecord[];
  rooms?: AcademicRoom[];
  timetableEntries?: TimetableEntry[];
  institutionalNotifications?: InstitutionalNotification[];
  notificationRecipients?: NotificationRecipient[];
  clearances?: GraduationClearance[];
  graduationRecords?: GraduationRecord[];
  documentRequests?: DocumentRequest[];
  studentCharges?: StudentCharge[];
  financialAdjustments?: FinancialAdjustment[];
  paymentAllocations?: PaymentAllocation[];
  lmsResources?: LMSCourseResource[];
  lmsAnnouncements?: LMSCourseAnnouncement[];
  lmsAssignments?: LMSAssignment[];
  lmsSubmissions?: LMSAssignmentSubmission[];
  digitalLibrary?: DigitalLibraryResource[];
  fixedAssets?: FixedAsset[];
  assetTransfers?: AssetTransferRecord[];
  assetMaintenanceLogs?: AssetMaintenanceRecord[];
  consumableMaterials?: ConsumableMaterial[];
  stockTransactions?: StockTransaction[];
  assetLocations?: AssetLocation[];
  responsiblePersons?: ResponsiblePerson[];
  masterCategories?: MasterCategory[];
  masterAssetTypes?: MasterAssetType[];
  masterDepartments?: MasterDepartment[];
  masterBuildings?: MasterBuilding[];
  masterFloors?: MasterFloor[];
  masterUnits?: MasterUnit[];
  masterConditions?: MasterCondition[];
  masterStatuses?: MasterStatusItem[];
  linkingTokens?: { [token: string]: { applicationNumber: string; expiresAt: number } };
}

const initialSeedData: DatabaseSchema = {
  campuses: [
    {
      id: 'dire_dawa',
      code: 'DD',
      name: { om: 'Dire Dawa', am: 'ድሬዳዋ', en: 'Dire Dawa' },
      status: 'ACTIVE',
      address: {
        om: 'Ozzie Plaza, Fooqii 3ffaa, Dire Dawa',
        am: 'ኦዚ ፕላዛ፣ 3ኛ ፎቅ፣ ድሬዳዋ',
        en: 'Ozzie Plaza, 3rd Floor, Dire Dawa'
      },
      phone: '+251 91 578 3741',
      email: 'olbrightcollege@gmail.com',
      mapLink: 'https://maps.google.com/?q=Dire+Dawa'
    },
    {
      id: 'nekemte',
      code: 'NK',
      name: { om: 'Nekemte', am: 'ነቀምቴ', en: 'Nekemte' },
      status: 'ACTIVE',
      address: {
        om: 'Fuuldura Yuniyeenii Giibee Dhiidheessaa, Nekemte',
        am: 'ጊቤ ዴዴሳ ዩኒየን ፊት ለፊት፣ ነቀምቴ',
        en: 'Infront of gibe dhidhesa union, Nekemte'
      },
      phone: '0911297881',
      email: 'olbrightcollege@gmail.com',
      mapLink: 'https://maps.google.com/?q=Nekemte'
    },
    {
      id: 'harar',
      code: 'HR',
      name: { om: 'Harar', am: 'ሐረር', en: 'Harar' },
      status: 'COMING_SOON',
      address: {
        om: 'Magaalaa Harar, Naannoo Jugal',
        am: 'ሐረር ከተማ፣ ጁጋል አካባቢ',
        en: 'Harar City, Near Jugal'
      },
      phone: '+251 91 578 3741',
      email: 'olbrightcollege@gmail.com'
    }
  ],
  entrances: [
    {
      id: '2026_ent1',
      campusId: 'dire_dawa',
      academicYear: '2026/2027',
      name: {
        om: '2026/27 — Galmee 1ffaa',
        am: '2026/27 — መግቢያ 1',
        en: '2026/27 — Entrance 1'
      },
      openingDate: '2026-08-01',
      closingDate: '2026-09-30',
      capacity: 500,
      status: 'OPEN'
    },
    {
      id: '2026_ent1_nk',
      campusId: 'nekemte',
      academicYear: '2026/2027',
      name: {
        om: '2026/27 — Galmee 1ffaa',
        am: '2026/27 — መግቢያ 1',
        en: '2026/27 — Entrance 1'
      },
      openingDate: '2026-08-01',
      closingDate: '2026-09-30',
      capacity: 400,
      status: 'OPEN'
    }
  ],
  programs: [
    // Degree Programs
    {
      id: 'acc_degree',
      name: { om: 'Accounting and Finance (Degree)', am: 'አካውንቲንግ እና ፋይናንስ (ዲግሪ)', en: 'Accounting and Finance (Degree)' },
      campusIds: ['dire_dawa', 'nekemte'],
      studyLevel: 'DEGREE',
      duration: { om: 'Waggaa 4 (Idilee fi Galgala)', am: '4 ዓመታት (መደበኛ እና ማታ)', en: '4 years (Regular & Extension)' },
      entryRequirements: {
        om: 'Qabxii Kutaa 12ffaa Seensa Yuunivarsiitii / Diploma level 4',
        am: 'የ12ኛ ክፍል ዩኒቨርሲቲ መግቢያ ውጤት / ዲፕሎማ',
        en: 'Grade 12 University Entrance Result / Level 4 Diploma'
      },
      tuitionFee: 1200,
      registrationFee: 300,
      campusFees: {
        dire_dawa: { registrationFee: 300, tuitionFee: 1200 },
        nekemte: { registrationFee: 300, tuitionFee: 1200 }
      },
      active: true,
      availableEntranceIds: ['2026_ent1', '2026_ent1_nk']
    },
    // TVET Programs (Level 2 - Level 4)
    {
      id: 'mkt_tvet',
      name: { om: 'Marketing and Sales Management (Level 2 - 4)', am: 'ማርኬቲንግ እና ሴልስ ማኔጅመንት (Level 2 - 4)', en: 'Marketing and Sales Management (TVET Level 2 - 4)' },
      campusIds: ['dire_dawa', 'nekemte'],
      studyLevel: 'DIPLOMA',
      duration: { om: 'Waggaa 2 (Idilee fi Galgala)', am: '2 ዓመታት (መደበኛ እና ማታ)', en: '2 years (Regular & Extension)' },
      entryRequirements: {
        om: 'Kutaa 10ffaa ykn 12ffaa Xumuruu',
        am: '10ኛ ወይም 12ኛ ክፍል ያጠናቀቁ',
        en: 'Completed Grade 10 or 12'
      },
      tuitionFee: 900,
      registrationFee: 300,
      campusFees: {
        dire_dawa: { registrationFee: 300, tuitionFee: 900 },
        nekemte: { registrationFee: 200, tuitionFee: 700 }
      },
      active: true,
      availableEntranceIds: ['2026_ent1', '2026_ent1_nk']
    },
    {
      id: 'acc_tvet',
      name: { om: 'Accounting and Finance (Level 2 - 4)', am: 'አካውንቲንግ እና ፋይናንስ (Level 2 - 4)', en: 'Accounting and Finance (TVET Level 2 - 4)' },
      campusIds: ['dire_dawa', 'nekemte'],
      studyLevel: 'DIPLOMA',
      duration: { om: 'Waggaa 2 (Idilee fi Galgala)', am: '2 ዓመታት (መደበኛ እና ማታ)', en: '2 years (Regular & Extension)' },
      entryRequirements: {
        om: 'Kutaa 10ffaa ykn 12ffaa Xumuruu',
        am: '10ኛ ወይም 12ኛ ክፍል ያጠናቀቁ',
        en: 'Completed Grade 10 or 12'
      },
      tuitionFee: 900,
      registrationFee: 300,
      campusFees: {
        dire_dawa: { registrationFee: 300, tuitionFee: 900 },
        nekemte: { registrationFee: 200, tuitionFee: 700 }
      },
      active: true,
      availableEntranceIds: ['2026_ent1', '2026_ent1_nk']
    },
    {
      id: 'ict_tvet',
      name: { om: 'Hardware and Networking - ICT (Level 2 - 4)', am: 'ሃርድዌር እናኔትወርኪንግ - ICT (Level 2 - 4)', en: 'Hardware and Networking - ICT (TVET Level 2 - 4)' },
      campusIds: ['dire_dawa', 'nekemte'],
      studyLevel: 'DIPLOMA',
      duration: { om: 'Waggaa 2 (Idilee fi Galgala)', am: '2 ዓመታት (መደበኛ እና ማታ)', en: '2 years (Regular & Extension)' },
      entryRequirements: {
        om: 'Kutaa 10ffaa ykn 12ffaa Xumuruu',
        am: '10ኛ ወይም 12ኛ ክፍል ያጠናቀቁ',
        en: 'Completed Grade 10 or 12'
      },
      tuitionFee: 900,
      registrationFee: 300,
      campusFees: {
        dire_dawa: { registrationFee: 300, tuitionFee: 900 },
        nekemte: { registrationFee: 200, tuitionFee: 700 }
      },
      active: true,
      availableEntranceIds: ['2026_ent1', '2026_ent1_nk']
    },
    {
      id: 'hrm_tvet',
      name: { om: 'Human Resource Management (Level 2 - 4)', am: 'ሁማን ሪሶርስ ማኔጅመንት (Level 2 - 4)', en: 'Human Resource Management (TVET Level 2 - 4)' },
      campusIds: ['dire_dawa', 'nekemte'],
      studyLevel: 'DIPLOMA',
      duration: { om: 'Waggaa 2 (Idilee fi Galgala)', am: '2 ዓመታት (መደበኛ እና ማታ)', en: '2 years (Regular & Extension)' },
      entryRequirements: {
        om: 'Kutaa 10ffaa ykn 12ffaa Xumuruu',
        am: '10ኛ ወይም 12ኛ ክፍል ያጠናቀቁ',
        en: 'Completed Grade 10 or 12'
      },
      tuitionFee: 900,
      registrationFee: 300,
      campusFees: {
        dire_dawa: { registrationFee: 300, tuitionFee: 900 },
        nekemte: { registrationFee: 200, tuitionFee: 700 }
      },
      active: true,
      availableEntranceIds: ['2026_ent1', '2026_ent1_nk']
    },
    {
      id: 'psm_tvet',
      name: { om: 'Purchasing and Supply Management (Level 2 - 4)', am: 'ፐርቼዚንግ እና ሰፕላይ ማኔጅመንት (Level 2 - 4)', en: 'Purchasing and Supply Management (TVET Level 2 - 4)' },
      campusIds: ['dire_dawa', 'nekemte'],
      studyLevel: 'DIPLOMA',
      duration: { om: 'Waggaa 2 (Idilee fi Galgala)', am: '2 ዓመታት (መደበኛ እና ማታ)', en: '2 years (Regular & Extension)' },
      entryRequirements: {
        om: 'Kutaa 10ffaa ykn 12ffaa Xumuruu',
        am: '10ኛ ወይም 12ኛ ክፍል ያጠናቀቁ',
        en: 'Completed Grade 10 or 12'
      },
      tuitionFee: 900,
      registrationFee: 300,
      campusFees: {
        dire_dawa: { registrationFee: 300, tuitionFee: 900 },
        nekemte: { registrationFee: 200, tuitionFee: 700 }
      },
      active: true,
      availableEntranceIds: ['2026_ent1', '2026_ent1_nk']
    },
    {
      id: 'pharmacy_tvet',
      name: { om: 'Pharmacy (Level 2 - 4)', am: 'ፋርማሲ (Level 2 - 4)', en: 'Pharmacy (TVET Level 2 - 4)' },
      campusIds: ['dire_dawa', 'nekemte'],
      studyLevel: 'DIPLOMA',
      duration: { om: 'Waggaa 2 (Idilee fi Galgala)', am: '2 ዓመታት (መደበኛ እና ማታ)', en: '2 years (Regular & Extension)' },
      entryRequirements: {
        om: 'Kutaa 10ffaa ykn 12ffaa Xumuruu (Sayinsii)',
        am: '10ኛ ወይም 12ኛ ክፍል ያጠናቀቁ (ሳይንስ)',
        en: 'Completed Grade 10 or 12 (Science)'
      },
      tuitionFee: 1400,
      registrationFee: 500,
      campusFees: {
        dire_dawa: { registrationFee: 500, tuitionFee: 1400 },
        nekemte: { registrationFee: 300, tuitionFee: 1200 }
      },
      active: true,
      availableEntranceIds: ['2026_ent1', '2026_ent1_nk']
    },
    {
      id: 'nursing_tvet',
      name: { om: 'Nursing (Level 2 - 4)', am: 'ነርሲንግ (Level 2 - 4)', en: 'Nursing (TVET Level 2 - 4)' },
      campusIds: ['dire_dawa', 'nekemte'],
      studyLevel: 'DIPLOMA',
      duration: { om: 'Waggaa 2 (Idilee fi Galgala)', am: '2 ዓመታት (መደበኛ እና ማታ)', en: '2 years (Regular & Extension)' },
      entryRequirements: {
        om: 'Kutaa 10ffaa ykn 12ffaa Xumuruu (Sayinsii)',
        am: '10ኛ ወይም 12ኛ ክፍል ያጠናቀቁ (ሳይንስ)',
        en: 'Completed Grade 10 or 12 (Science)'
      },
      tuitionFee: 1400,
      registrationFee: 500,
      campusFees: {
        dire_dawa: { registrationFee: 500, tuitionFee: 1400 },
        nekemte: { registrationFee: 300, tuitionFee: 1200 }
      },
      active: true,
      availableEntranceIds: ['2026_ent1', '2026_ent1_nk']
    },
    // Short-Term Training
    {
      id: 'comp_short',
      name: { om: 'Basic Computer Skills', am: 'መሠረታዊ የኮምፒውተር ክህሎት', en: 'Basic Computer Skills' },
      campusIds: ['dire_dawa', 'nekemte'],
      studyLevel: 'SHORT_TRAINING',
      duration: { om: 'Ji\'a 2 – 6 (Idilee, Galgala, Sanbata, VIP)', am: 'ከ2 – 6 ወራት (መደበኛ፣ ማታ፣ ቅዳሜና እሁድ፣ VIP)', en: '2 – 6 months (Regular, Extension, Weekend, VIP)' },
      entryRequirements: { om: 'Gahaa', am: 'ለሁሉም ክፍት', en: 'Open to all' },
      tuitionFee: 5200,
      registrationFee: 0,
      campusFees: {
        dire_dawa: { registrationFee: 0, tuitionFee: 5200 },
        nekemte: { registrationFee: 0, tuitionFee: 5200 }
      },
      active: true,
      availableEntranceIds: ['2026_ent1', '2026_ent1_nk']
    },
    {
      id: 'webdev_short',
      name: { om: 'Website Development', am: 'ዌብሳይት ልማት (Website Development)', en: 'Website Development' },
      campusIds: ['dire_dawa', 'nekemte'],
      studyLevel: 'SHORT_TRAINING',
      duration: { om: 'Ji\'a 2 – 6 (Idilee, Galgala, Sanbata, VIP)', am: 'ከ2 – 6 ወራት (መደበኛ፣ ማታ፣ ቅዳሜና እሁድ፣ VIP)', en: '2 – 6 months (Regular, Extension, Weekend, VIP)' },
      entryRequirements: { om: 'Gahaa', am: 'ለሁሉም ክፍት', en: 'Open to all' },
      tuitionFee: 5200,
      registrationFee: 0,
      campusFees: {
        dire_dawa: { registrationFee: 0, tuitionFee: 5200 },
        nekemte: { registrationFee: 0, tuitionFee: 5200 }
      },
      active: true,
      availableEntranceIds: ['2026_ent1', '2026_ent1_nk']
    },
    {
      id: 'frontend_short',
      name: { om: 'Front-End Website Development', am: 'ፍሮንት-ኤንድ ዌብሳይት ልማት (Front-End Development)', en: 'Front-End Website Development' },
      campusIds: ['dire_dawa', 'nekemte'],
      studyLevel: 'SHORT_TRAINING',
      duration: { om: 'Ji\'a 2 – 6 (Idilee, Galgala, Sanbata, VIP)', am: 'ከ2 – 6 ወራት (መደበኛ፣ ማታ፣ ቅዳሜና እሁድ፣ VIP)', en: '2 – 6 months (Regular, Extension, Weekend, VIP)' },
      entryRequirements: { om: 'Gahaa', am: 'ለሁሉም ክፍት', en: 'Open to all' },
      tuitionFee: 5200,
      registrationFee: 0,
      campusFees: {
        dire_dawa: { registrationFee: 0, tuitionFee: 5200 },
        nekemte: { registrationFee: 0, tuitionFee: 5200 }
      },
      active: true,
      availableEntranceIds: ['2026_ent1', '2026_ent1_nk']
    },
    {
      id: 'backend_short',
      name: { om: 'Back-End Website Development', am: 'ባክ-ኤንድ ዌብሳይት ልማት (Back-End Development)', en: 'Back-End Website Development' },
      campusIds: ['dire_dawa', 'nekemte'],
      studyLevel: 'SHORT_TRAINING',
      duration: { om: 'Ji\'a 2 – 6 (Idilee, Galgala, Sanbata, VIP)', am: 'ከ2 – 6 ወራት (መደበኛ፣ ማታ፣ ቅዳሜና እሁድ፣ VIP)', en: '2 – 6 months (Regular, Extension, Weekend, VIP)' },
      entryRequirements: { om: 'Gahaa', am: 'ለሁሉም ክፍት', en: 'Open to all' },
      tuitionFee: 5200,
      registrationFee: 0,
      campusFees: {
        dire_dawa: { registrationFee: 0, tuitionFee: 5200 },
        nekemte: { registrationFee: 0, tuitionFee: 5200 }
      },
      active: true,
      availableEntranceIds: ['2026_ent1', '2026_ent1_nk']
    },
    {
      id: 'python_short',
      name: { om: 'Python Programming', am: 'ፓይተን ፕሮግራሚንግ (Python Programming)', en: 'Python Programming' },
      campusIds: ['dire_dawa', 'nekemte'],
      studyLevel: 'SHORT_TRAINING',
      duration: { om: 'Ji\'a 2 – 6 (Idilee, Galgala, Sanbata, VIP)', am: 'ከ2 – 6 ወራት (መደበኛ፣ ማታ፣ ቅዳሜና እሁድ፣ VIP)', en: '2 – 6 months (Regular, Extension, Weekend, VIP)' },
      entryRequirements: { om: 'Gahaa', am: 'ለሁሉም ክፍት', en: 'Open to all' },
      tuitionFee: 5200,
      registrationFee: 0,
      campusFees: {
        dire_dawa: { registrationFee: 0, tuitionFee: 5200 },
        nekemte: { registrationFee: 0, tuitionFee: 5200 }
      },
      active: true,
      availableEntranceIds: ['2026_ent1', '2026_ent1_nk']
    },
    {
      id: 'ml_short',
      name: { om: 'Machine Learning', am: 'ማሽን ለርኒንግ (Machine Learning)', en: 'Machine Learning' },
      campusIds: ['dire_dawa', 'nekemte'],
      studyLevel: 'SHORT_TRAINING',
      duration: { om: 'Ji\'a 2 – 6 (Idilee, Galgala, Sanbata, VIP)', am: 'ከ2 – 6 ወራት (መደበኛ፣ ማታ፣ ቅዳሜና እሁድ፣ VIP)', en: '2 – 6 months (Regular, Extension, Weekend, VIP)' },
      entryRequirements: { om: 'Gahaa', am: 'ለሁሉም ክፍት', en: 'Open to all' },
      tuitionFee: 5200,
      registrationFee: 0,
      campusFees: {
        dire_dawa: { registrationFee: 0, tuitionFee: 5200 },
        nekemte: { registrationFee: 0, tuitionFee: 5200 }
      },
      active: true,
      availableEntranceIds: ['2026_ent1', '2026_ent1_nk']
    }
  ],
  referralCampaigns: [],
  students: [],
  payments: [],
  adminUsers: [
    {
      id: 'superadmin',
      username: 'admin',
      fullName: 'System Administrator',
      role: 'SUPER_ADMIN',
      email: 'admin@olbright.edu.et',
      passwordHash: '$2b$10$1euIU2m2HSmJBZg.yOe5NOQQ1iEd.Be.fAeelbM.EOh.rSmKRg5Ei'
    },
    {
      id: 'direadmin',
      username: 'diredawa_admin',
      fullName: 'Abebe Tadesse (Dire Dawa Admin)',
      role: 'CAMPUS_ADMIN',
      campusId: 'dire_dawa',
      email: 'diredawa.admin@olbright.edu.et',
      passwordHash: '$2b$10$1euIU2m2HSmJBZg.yOe5NOQQ1iEd.Be.fAeelbM.EOh.rSmKRg5Ei'
    },
    {
      id: 'nekemteadmin',
      username: 'nekemte_admin',
      fullName: 'Gemechu Tolera (Nekemte Admin)',
      role: 'CAMPUS_ADMIN',
      campusId: 'nekemte',
      email: 'nekemte.admin@olbright.edu.et',
      passwordHash: '$2b$10$1euIU2m2HSmJBZg.yOe5NOQQ1iEd.Be.fAeelbM.EOh.rSmKRg5Ei'
    },
    {
      id: 'financeadmin',
      username: 'finance_admin',
      fullName: 'Tigist Alemu (Finance Lead)',
      role: 'FINANCE_ADMIN',
      email: 'finance@olbright.edu.et',
      passwordHash: '$2b$10$1euIU2m2HSmJBZg.yOe5NOQQ1iEd.Be.fAeelbM.EOh.rSmKRg5Ei'
    },
    {
      id: 'regadmin',
      username: 'reg_admin',
      fullName: 'Girma Lemma (Registration Officer)',
      role: 'REGISTRATION_ADMIN',
      email: 'registrar@olbright.edu.et',
      passwordHash: '$2b$10$1euIU2m2HSmJBZg.yOe5NOQQ1iEd.Be.fAeelbM.EOh.rSmKRg5Ei'
    }
  ],
  adminSessions: [],
  auditLogs: [],
  notifications: [],
  telegramLogs: [
    {
      id: 'log_001',
      timestamp: new Date().toISOString(),
      level: 'INFO',
      event: 'BOT_STARTED',
      details: 'Telegram Engine Initialized in Webhook/Polling hybrid mode'
    }
  ],
  telegramBotConfig: {
    botToken: '',
    webhookUrl: '',
    webAppUrl: '',
    customMenuButton: '📝 Apply Now',
    isWebhookConnected: false,
    webhookStatusDetails: 'Polling active / Webhook pending setup'
  },
  adminEmailNotifications: [],
  adminQuestions: [],
  officialKnowledge: [],
  settings: {
    aboutUs: {
      om: 'OL-BRIGHT International College barnoota qulqullina olaanaa qabuun barattoota qopheessuu irratti fuulleffateera. Dameewwan adda addaa keessatti saayinsii kompiyuutaraa, daldala, fayyaa fi leenjii gabaabaa dhugaatiin barnoota kenna.',
      am: 'ኦኤል-ብራይት ኢንተርናሽናል ኮሌጅ በላቀ የትምህርት ጥራትና በተግባር የተደገፈ ስልጠና ለተማሪዎች በመስጠት የሚታወቅ ከፍተኛ የትምህርት ተቋም ነው።',
      en: 'OL-BRIGHT International College is dedicated to providing high-quality, practical, and accredited higher education across technology, business, health sciences, and vocational training.'
    },
    vision: {
      om: 'Itoophiyaa fi Baha Afrikaa keessatti kolleejjii dorgomaa fi wiirtuu beekumsaa ta\'uu.',
      am: 'በኢትዮጵያና ምስራቅ አፍሪካ ቀዳሚና ተወዳዳሪ የትምህርት ማዕከል መሆን።',
      en: 'To be a premier international college and center of innovation in Ethiopia and East Africa.'
    },
    mission: {
      om: 'Barattoota gartuu gabaaf qophaa\'an, dandeettii teeknoolojii fi ogummaa gahaa qaban horachuu.',
      am: 'ለገበያ ብቁ የሆኑ፣ በቴክኖሎጂና በሙያ የበለፀጉ ዜጎችን ማፍራት።',
      en: 'Empowering students with practical skills, technological competencies, and ethical leadership.'
    },
    accreditation: {
      om: 'Ministeera Barnoota fi Dhabbata Qulqullina Barnoota Olaanaa (ETA) tiin seeraan galmaa\'ee beekamtii kan argate.',
      am: 'በትምህርት ሚኒስቴር እና በትምህርትና ሥልጠና ባለሥልጣን (ETA) ሕጋዊ እውቅና የተሰጠው።',
      en: 'Fully accredited by the Ministry of Education and Education & Training Authority (ETA).'
    },
    announcement: {
      om: '📢 Galmeen BARA 2026/27 Banameera!',
      am: '📢 የ2026/27 ትምህርት ዘመን ምዝገባ ተጀምሯል!',
      en: '📢 2026/27 Academic Year Registration is OPEN!'
    },
    mainPhone: 'Dire Dawa: +251 91 578 3741 | Nekemte: 0911297881',
    mainEmail: 'olbrightcollege@gmail.com',
    adminNotificationEmails: ['olbrightcollege@gmail.com', 'olbrighcollege@gmail.com', 'admin@olbright.edu.et'],
    website: 'www.olbrightcollege.edu.et',
    telegramGroup: 'https://t.me/olbrightcollege',
    telegramBotUsername: '@Olbrightcollegebot',
    telegramWebAppUrl: 'https://ais-dev-jipt7lwmb6ttfzox4shpel-748890281016.europe-west2.run.app',
    paymentAccounts: {
      telebirr: {
        accountName: 'OL-BRIGHT College',
        accountNumber: '1000 8829 3011'
      },
      cbe: {
        accountName: 'OL-BRIGHT International College',
        accountNumber: '9596'
      },
      awash: {
        accountName: 'OL-BRIGHT College PLC',
        accountNumber: '0132 0998 1234 00'
      }
    }
  },
  botSessions: [],
  news: [
    {
      id: 'news_1',
      title: 'Running for Elders — Community Solidarity Initiative',
      slug: 'running-for-elders-community-solidarity',
      summary: 'OL-BRIGHT International College staff and students ran together to demonstrate care, respect, and responsibility toward senior citizens in Dire Dawa.',
      content: 'OL-BRIGHT International College believes strongly in community engagement and social responsibility. Our annual charity run dedicated to honoring local elders brought together hundreds of students, academic staff, and civic leaders in Dire Dawa to foster solidarity, respect, and intergenerational support.',
      imageUrl: '/images/elders1.jpg',
      status: 'PUBLISHED',
      published: true,
      featured: true,
      publishedAt: '2026-01-15T10:00:00.000Z',
      category: 'Social Responsibility',
      campusId: 'dire_dawa',
      createdAt: '2026-01-15T10:00:00.000Z',
      updatedAt: '2026-01-15T10:00:00.000Z'
    },
    {
      id: 'news_2',
      title: 'MoU Signing with Dire Dawa Police & Local Agencies',
      slug: 'mou-signing-dire-dawa-police',
      summary: 'Official MoU signing for strategic capacity building, ICT skills development, and community support training programs.',
      content: 'OL-BRIGHT International College signed a landmark Memorandum of Understanding with Dire Dawa Police and regional agencies to provide specialized ICT training, hardware maintenance, and professional certificate programs for officers and civil servants.',
      imageUrl: '/images/mou_2.jpg',
      status: 'PUBLISHED',
      published: true,
      featured: true,
      publishedAt: '2025-12-10T14:30:00.000Z',
      category: 'Institutional Partnership',
      campusId: 'dire_dawa',
      createdAt: '2025-12-10T14:30:00.000Z',
      updatedAt: '2025-12-10T14:30:00.000Z'
    },
    {
      id: 'news_3',
      title: 'Grand Graduation Ceremony in Dire Dawa',
      slug: 'grand-graduation-ceremony-2025',
      summary: 'Celebrating another successful cohort of TVET Diploma and Bachelor Degree graduates entering Ethiopia’s workforce.',
      content: 'With immense pride and celebration, OL-BRIGHT International College held its annual graduation ceremony. Graduates across Accounting, Marketing, Computer Science, and Nursing received their diplomas and degrees, ready to contribute meaningfully to regional and national development.',
      imageUrl: '/images/graduation10.jpg',
      status: 'PUBLISHED',
      published: true,
      featured: false,
      publishedAt: '2025-08-20T09:00:00.000Z',
      category: 'Academic Success',
      campusId: 'dire_dawa',
      createdAt: '2025-08-20T09:00:00.000Z',
      updatedAt: '2025-08-20T09:00:00.000Z'
    }
  ],
  events: [
    {
      id: 'event_1',
      title: 'Entrepreneurship & Tech Innovation Challenge',
      slug: 'entrepreneurship-tech-innovation-challenge-2026',
      description: 'Students present practical web applications, business plans, and software prototypes to industry judges and local business leaders.',
      eventDate: '2026-09-15',
      startTime: '09:00 AM',
      endTime: '04:00 PM',
      location: 'Dire Dawa Main Campus Assembly Hall',
      campusId: 'dire_dawa',
      organizer: 'Department of Computing & Business',
      imageUrl: '/images/mou_3.jpg',
      status: 'PUBLISHED',
      published: true,
      featured: true,
      createdAt: '2026-08-01T00:00:00.000Z',
      updatedAt: '2026-08-01T00:00:00.000Z'
    },
    {
      id: 'event_2',
      title: 'Dire Dawa Police ICT Capacity Training Batch 2',
      slug: 'police-ict-capacity-training-batch-2',
      description: 'Hands-on hardware troubleshooting, networking fundamentals, and office productivity training for law enforcement personnel.',
      eventDate: '2026-09-25',
      startTime: '08:30 AM',
      endTime: '01:00 PM',
      location: 'OL-BRIGHT Computer Lab 1 & 2',
      campusId: 'dire_dawa',
      organizer: 'ICT Training Center',
      imageUrl: '/images/mou_4.jpg',
      status: 'PUBLISHED',
      published: true,
      featured: false,
      createdAt: '2026-08-01T00:00:00.000Z',
      updatedAt: '2026-08-01T00:00:00.000Z'
    },
    {
      id: 'event_3',
      title: '2026/27 Mid-Year Admissions Registration Deadline',
      slug: 'admissions-registration-deadline-2026',
      description: 'Final cutoff for regular degree and TVET level 1-4 entrance applications across Dire Dawa and Nekemte campuses.',
      eventDate: '2026-09-30',
      startTime: '08:00 AM',
      endTime: '05:00 PM',
      location: 'Dire Dawa & Nekemte Registrar Offices',
      campusId: 'dire_dawa',
      organizer: 'Office of the Registrar',
      imageUrl: '/images/graduation1.jpg',
      status: 'PUBLISHED',
      published: true,
      featured: true,
      createdAt: '2026-08-01T00:00:00.000Z',
      updatedAt: '2026-08-01T00:00:00.000Z'
    }
  ],
  announcements: [
    {
      id: 'ann_1',
      title: 'Registration for 2026/27 Academic Year is Officially Open',
      content: 'All prospective students can apply online through our official website or via our Telegram WebApp bot (@Olbrightcollegebot). Scholarships and referral discounts are available for early applicants.',
      priority: 'HIGH',
      status: 'PUBLISHED',
      published: true,
      startDate: '2026-08-01',
      expiryDate: '2026-09-30',
      campusId: 'dire_dawa',
      category: 'Admissions',
      createdAt: '2026-08-01T00:00:00.000Z',
      updatedAt: '2026-08-01T00:00:00.000Z'
    },
    {
      id: 'ann_2',
      title: 'New Computer Lab Equipment Installed in Nekemte Campus',
      content: 'To support hands-on practical learning in software engineering and networking, state-of-the-art workstations have been installed at our Nekemte campus facility.',
      priority: 'MEDIUM',
      status: 'PUBLISHED',
      published: true,
      startDate: '2026-08-05',
      expiryDate: '2026-09-15',
      campusId: 'nekemte',
      category: 'Facilities',
      createdAt: '2026-08-05T00:00:00.000Z',
      updatedAt: '2026-08-05T00:00:00.000Z'
    }
  ],
  homepage: {
    announcementBar: {
      enabled: true,
      badgeText: { om: 'SEENSA 2026/27', am: '2026/27 መግቢያ', en: 'ADMISSIONS 2026/27' },
      text: { om: '📢 Galmeen BARA 2026/27 Banameera! Koorsiiwwan Degree, Level 1-4 fi Leenjii Gabaabaa irratti galmaa\'aa.', am: '📢 የ2026/27 ትምህርት ዘመን ምዝገባ ተጀምሯል! በዲግሪ፣ በደረጃ 1-4 እና በአጭር ጊዜ ስልጠናዎች ይመዝገቡ።', en: '📢 2026/27 Academic Year Registration is OPEN for Degree, TVET Level 1-4, and Short-Term Certificates!' },
      linkUrl: '/register-webapp'
    },
    hero: {
      badgeText: { om: 'AKKAADAAMII BEKAMAMAA', am: 'እውቅና ያለው ኮሌጅ', en: 'ACCREDITED INTERNATIONAL COLLEGE' },
      title: { om: 'Gara Fuuldura Kee OL-BRIGHT Wajjin Ijaari', am: 'ወደፊትዎን ከኦኤል-ብራይት ጋር ይገንቡ', en: 'Build Your Future with OL-BRIGHT College' },
      subtitle: { om: 'Barnoota teeknoolojii, daldalaa, fayyaa fi ogummaa qulqullina olaanaa qabuun addunyaa irratti dorgomaa ta\'i.', am: 'በቴክኖሎጂ፣ በንግድ፣ በጤና ሳይንስና በሙያ ትምህርት በላቀ ጥራት በመሰልጠን ለዓለም አቀፍ ተወዳዳሪነት ይበቁ።', en: 'Excellence in Higher Education, Practical Skill Training & Digital Innovation across Dire Dawa and Nekemte Campuses.' },
      heroImageUrl: '/images/graduation1.jpg',
      primaryCtaText: { om: 'Amma Galmaa\'a (Apply Now)', am: 'አሁኑኑ ይመዝገቡ', en: 'Apply Online Now' },
      primaryCtaLink: '/register-webapp',
      secondaryCtaText: { om: 'Sagantaalee Barnoota', am: 'ትምህርቶችን ይመልከቱ', en: 'Explore Programs' },
      secondaryCtaLink: '/programs'
    },
    accreditation: {
      title: { om: 'Beekamtii Seeraa fi Qulqullina Barnoota', am: 'ሕጋዊ እውቅና እና የትምህርት ጥራት', en: 'Fully Accredited & Government Recognized' },
      body: { om: 'OL-BRIGHT International College Ministeera Barnoota fi Dhabbata Qulqullina Barnoota Olaanaa (ETA) tiin seeraan galmaa\'ee beekamtii kan argate dha.', am: 'በኢትዮጵያ ትምህርት ሚኒስቴር እና በትምህርትና ሥልጠና ባለሥልጣን (ETA) ሕጋዊ እውቅና የተሰጠው ከፍተኛ የትምህርት ተቋም።', en: 'Authorized by the Ministry of Education and Education & Training Authority (ETA) offering recognized Degree, TVET, and Professional Certificates.' },
      badgeText: { om: 'BEKAMAMAA (ETA)', am: 'እውቅና ያለው (ETA)', en: 'ETA ACCREDITED' }
    },
    stats: [
      { id: 'stat_1', value: '15,000+', label: { om: 'Barattoota Eebbifaman', am: 'ተመርቀው የወጡ ተማሪዎች', en: 'Graduated Alumni' }, iconName: 'GraduationCap' },
      { id: 'stat_2', value: '98%', label: { om: 'Carraa Hojii Argasuu', am: 'የሥራ እድል ማግኘት', en: 'Employment Rate' }, iconName: 'Award' },
      { id: 'stat_3', value: '2', label: { om: 'Magaalota Kaampasii', am: 'የካምፓስ ከተሞች', en: 'Active Campuses' }, iconName: 'Building2' },
      { id: 'stat_4', value: '25+', label: { om: 'Sagantaalee Barnoota', am: 'የትምህርት ፕሮግራሞች', en: 'Accredited Programs' }, iconName: 'BookOpen' }
    ],
    welcome: {
      title: { om: 'Baga Gara OL-BRIGHT College Nagaan Dhuftan', am: 'እንኳን ወደ ኦኤል-ብራይት ኮሌጅ በደህና መጡ', en: 'Welcome to OL-BRIGHT International College' },
      message: { om: 'OL-BRIGHT International College barnoota qulqullina olaanaa qabuun barattoota qopheessuu irratti fuulleffateera. Kaampasota keenya Dire Dawaa fi Nekemte keessatti leenjii dhugaatiin gabaaf qophaa\'an kennina.', am: 'ኦኤል-ብራይት ኢንተርናሽናል ኮሌጅ በላቀ የትምህርት ጥራትና በተግባር የተደገፈ ስልጠና ለተማሪዎች በመስጠት የሚታወቅ ከፍተኛ የትምህርት ተቋም ነው።', en: 'We provide transformative education that pairs academic rigor with hands-on practical skills in computing, healthcare, business management, and modern engineering.' },
      quote: { om: 'Barnoonni fungoo dhaloota boruutii; ogummaan immoo furtuu milkaa\'inaati.', am: 'ትምህርት የወደፊት ተስፋ ነው፤ ሙያ ደግሞ የስኬት ቁልፍ ነው።', en: 'Empowering Ethiopia’s youth with industry-ready practical skills and digital literacy.' },
      authorName: 'College Leadership Team',
      authorTitle: { om: 'Hogganoota Kolleejjii', am: 'የኮሌጁ አመራሮች', en: 'Board of Governors & Academic Council' },
      authorPhotoUrl: '/images/mou_2.jpg'
    },
    showcaseSection: {
      title: { om: 'Magaalota Kaampasii Keenyaa', am: 'የካምፓስ ቅርንጫፎቻችን', en: 'Our Campus Locations' },
      subtitle: { om: 'Dire Dawaa fi Nekemte keessatti mana barumsaa meeshaa ammayyaatiin ijaarame', am: 'በድሬዳዋ እና በነቀምቴ ዘመናዊ የትምህርት ማዕከላት', en: 'Modern learning spaces equipped with digital labs, libraries, and practical training centers.' }
    },
    finalCta: {
      title: { om: 'Tarkaanfii Jalqabaa Gara Milkaa\'ina keetti Fudhadhu', am: 'ወደ ስኬታማ ወደፊትዎ የመጀመሪያውን እርምጃ ይውሰዱ', en: 'Ready to Transform Your Career?' },
      subtitle: { om: 'Amma intarneetiin ykn Telegram Mini App keenyaan daqiiqaa 3 keessatti galmaa\'aa.', am: 'በድረ-ገጻችን ወይም በቴሌግራም አፕሊኬሽናችን በ3 ደቂቃ ውስጥ ይመዝገቡ።', en: 'Join thousands of successful graduates. Apply online or via our official Telegram WebApp in under 3 minutes.' },
      buttonText: { om: 'Amma Galmaa\'a', am: 'አሁኑኑ ይመዝገቡ', en: 'Start Application Now' },
      buttonLink: '/register-webapp'
    }
  },
  mediaLibrary: [
    { id: 'med_1', title: 'Original OL-BRIGHT Official Logo (PNG)', url: '/logo.png', category: 'Logo', createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 'med_2', title: 'Original OL-BRIGHT Official Logo (JPG)', url: '/logo.jpg', category: 'Logo', createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 'med_3', title: 'Graduation Ceremony Group Photo 1', url: '/images/graduation1.jpg', category: 'Graduation', createdAt: '2026-01-15T00:00:00.000Z' },
    { id: 'med_4', title: 'Graduation Cap & Diploma Moment', url: '/images/graduation10.jpg', category: 'Graduation', createdAt: '2026-01-15T00:00:00.000Z' },
    { id: 'med_5', title: 'Grand Graduation Celebration', url: '/images/graduation2.jpg', category: 'Graduation', createdAt: '2026-01-15T00:00:00.000Z' },
    { id: 'med_6', title: 'MoU Signing with Dire Dawa Police', url: '/images/mou_2.jpg', category: 'Events', createdAt: '2025-12-10T00:00:00.000Z' },
    { id: 'med_7', title: 'MOU Partnership Exchange', url: '/images/mou_3.jpg', category: 'Events', createdAt: '2025-12-10T00:00:00.000Z' },
    { id: 'med_8', title: 'MoU Institutional Support', url: '/images/mou_4.jpg', category: 'Events', createdAt: '2025-12-10T00:00:00.000Z' },
    { id: 'med_9', title: 'Running for Elders Solidarity Run 1', url: '/images/elders1.jpg', category: 'Community', createdAt: '2026-01-15T00:00:00.000Z' },
    { id: 'med_10', title: 'Running for Elders Solidarity Run 2', url: '/images/elders2.jpg', category: 'Community', createdAt: '2026-01-15T00:00:00.000Z' },
    { id: 'med_11', title: 'Tech Entrepreneurship Presentation', url: '/images/entrepreneur.jpg', category: 'Students', createdAt: '2026-02-01T00:00:00.000Z' },
    { id: 'med_12', title: 'Degree Programs Feature Banner', url: '/images/degree-card.jpg', category: 'Programs', createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 'med_13', title: 'TVET Diploma Feature Banner', url: '/images/tvet-card.jpg', category: 'Programs', createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 'med_14', title: 'Short-Term Training Feature Banner', url: '/images/short-card.jpg', category: 'Programs', createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 'med_15', title: 'Dire Dawa Ozzie Plaza Campus View', url: '/images/karamara.jpg', category: 'Campus', createdAt: '2026-01-01T00:00:00.000Z' }
  ],
  courses: [
    { id: 'course_acc_101', code: 'ACCT-101', name: 'Principles of Accounting I', creditHours: 4, programId: 'acc_degree', department: 'Accounting & Finance', academicYear: '2025/2026', yearLevel: 1, semester: '1' },
    { id: 'course_acc_102', code: 'ACCT-102', name: 'Principles of Accounting II', creditHours: 4, programId: 'acc_degree', department: 'Accounting & Finance', academicYear: '2025/2026', yearLevel: 1, semester: '2' },
    { id: 'course_acc_201', code: 'ACCT-201', name: 'Intermediate Financial Accounting I', creditHours: 3, programId: 'acc_degree', department: 'Accounting & Finance', academicYear: '2025/2026', yearLevel: 2, semester: '1' },
    { id: 'course_acc_202', code: 'ACCT-202', name: 'Intermediate Financial Accounting II', creditHours: 3, programId: 'acc_degree', department: 'Accounting & Finance', academicYear: '2025/2026', yearLevel: 2, semester: '2' },
    { id: 'course_cs_101', code: 'CS-101', name: 'Introduction to Computing', creditHours: 3, programId: 'acc_degree', department: 'Accounting & Finance', academicYear: '2025/2026', yearLevel: 1, semester: '1' },
    { id: 'course_math_101', code: 'MATH-101', name: 'Freshman Mathematics', creditHours: 3, programId: 'acc_degree', department: 'Accounting & Finance', academicYear: '2025/2026', yearLevel: 1, semester: '1' }
  ],
  tvetModules: [
    { id: 'mod_acc_201', code: 'TVET-ACC1', name: 'Basics of Financial Recordkeeping', theoryHours: 20, practicalHours: 40, ojtHours: 20, totalHours: 80, level: 2, programId: 'acc_tvet', trainingPeriod: 'Year 1 Semester 1' },
    { id: 'mod_acc_301', code: 'TVET-ACC2', name: 'Processing Financial Transactions', theoryHours: 15, practicalHours: 35, ojtHours: 10, totalHours: 60, level: 3, programId: 'acc_tvet', trainingPeriod: 'Year 1 Semester 2' },
    { id: 'mod_acc_401', code: 'TVET-ACC3', name: 'Reporting Financial Performance', theoryHours: 25, practicalHours: 50, ojtHours: 25, totalHours: 100, level: 4, programId: 'acc_tvet', trainingPeriod: 'Year 2 Semester 1' }
  ],
  courseResults: [],
  tvetModuleResults: [],
  semesterResults: [],
  cumulativeResults: [],
  gradeScales: [
    { id: 'scale_1', letter: 'A+', minMark: 90, maxMark: 100, gradePoint: 4.0, description: 'Outstanding', status: 'PASS' },
    { id: 'scale_2', letter: 'A', minMark: 85, maxMark: 89, gradePoint: 4.0, description: 'Excellent', status: 'PASS' },
    { id: 'scale_3', letter: 'A-', minMark: 80, maxMark: 84, gradePoint: 3.75, description: 'Very Good', status: 'PASS' },
    { id: 'scale_4', letter: 'B+', minMark: 75, maxMark: 79, gradePoint: 3.5, description: 'Very Good', status: 'PASS' },
    { id: 'scale_5', letter: 'B', minMark: 70, maxMark: 74, gradePoint: 3.0, description: 'Good', status: 'PASS' },
    { id: 'scale_6', letter: 'B-', minMark: 65, maxMark: 69, gradePoint: 2.75, description: 'Good', status: 'PASS' },
    { id: 'scale_7', letter: 'C+', minMark: 60, maxMark: 64, gradePoint: 2.5, description: 'Satisfactory', status: 'PASS' },
    { id: 'scale_8', letter: 'C', minMark: 50, maxMark: 59, gradePoint: 2.0, description: 'Minimum Pass', status: 'PASS' },
    { id: 'scale_9', letter: 'C-', minMark: 45, maxMark: 49, gradePoint: 1.75, description: 'Unsatisfactory / Conditional', status: 'CONDITIONAL' },
    { id: 'scale_10', letter: 'D', minMark: 40, maxMark: 44, gradePoint: 1.0, description: 'Very Poor', status: 'FAIL' },
    { id: 'scale_11', letter: 'Fx', minMark: 30, maxMark: 39, gradePoint: 0.0, description: 'Supplementary Exam Required', status: 'FAIL' },
    { id: 'scale_12', letter: 'F', minMark: 0, maxMark: 29, gradePoint: 0.0, description: 'Fail / Repeat Course', status: 'FAIL' }
  ],
  resultImports: [],
  academicDocuments: [],
  instructors: [
    {
      id: 'inst_1',
      staffId: 'EMP-DD-001',
      fullName: 'Dr. Dawit Bekele',
      email: 'dawit.bekele@olbright.edu.et',
      phone: '+251911223344',
      campusId: 'dire_dawa',
      department: 'Accounting & Finance',
      qualification: 'PhD in Financial Economics',
      specialization: 'Financial Accounting & Audit',
      status: 'ACTIVE',
      assignedCourseIds: ['course_acc_101', 'course_acc_102'],
      createdAt: '2026-01-10T08:00:00.000Z'
    },
    {
      id: 'inst_2',
      staffId: 'EMP-DD-002',
      fullName: 'Eng. Tigist Haile',
      email: 'tigist.haile@olbright.edu.et',
      phone: '+251911334455',
      campusId: 'dire_dawa',
      department: 'Computer Science',
      qualification: 'MSc in Computer Science',
      specialization: 'Software Engineering & Databases',
      status: 'ACTIVE',
      assignedCourseIds: ['course_cs_101'],
      createdAt: '2026-01-10T08:00:00.000Z'
    },
    {
      id: 'inst_3',
      staffId: 'EMP-NK-001',
      fullName: 'Mr. Tolosa Gemechu',
      email: 'tolosa.gemechu@olbright.edu.et',
      phone: '+251917556677',
      campusId: 'nekemte',
      department: 'Accounting & Finance',
      qualification: 'MSc in Accounting and Finance',
      specialization: 'Corporate Finance & Cost Accounting',
      status: 'ACTIVE',
      assignedCourseIds: ['course_acc_101'],
      createdAt: '2026-01-12T08:00:00.000Z'
    },
    {
      id: 'inst_4',
      staffId: 'EMP-NK-002',
      fullName: 'Ms. Chaltu Abera',
      email: 'chaltu.abera@olbright.edu.et',
      phone: '+251917667788',
      campusId: 'nekemte',
      department: 'Computing & Applied Technology',
      qualification: 'BSc in Information Systems',
      specialization: 'Network Administration & Web Systems',
      status: 'ACTIVE',
      assignedCourseIds: ['course_cs_101'],
      createdAt: '2026-01-12T08:00:00.000Z'
    }
  ],
  classSections: [
    {
      id: 'sec_acct101_dd_a',
      sectionCode: 'ACCT101-A',
      courseId: 'course_acc_101',
      courseCode: 'ACCT-101',
      courseName: 'Principles of Accounting I',
      campusId: 'dire_dawa',
      academicYear: '2025/2026',
      semester: '1',
      instructorId: 'inst_1',
      instructorName: 'Dr. Dawit Bekele',
      room: 'Hall 301',
      schedule: 'Mon / Wed 09:00 AM - 11:30 AM',
      capacity: 45,
      enrolledStudentIds: [],
      status: 'ACTIVE',
      createdAt: '2026-01-15T09:00:00.000Z'
    },
    {
      id: 'sec_cs101_dd_a',
      sectionCode: 'CS101-A',
      courseId: 'course_cs_101',
      courseCode: 'CS-101',
      courseName: 'Introduction to Computing',
      campusId: 'dire_dawa',
      academicYear: '2025/2026',
      semester: '1',
      instructorId: 'inst_2',
      instructorName: 'Eng. Tigist Haile',
      room: 'Lab 2',
      schedule: 'Tue / Thu 02:00 PM - 04:30 PM',
      capacity: 40,
      enrolledStudentIds: [],
      status: 'ACTIVE',
      createdAt: '2026-01-15T09:00:00.000Z'
    },
    {
      id: 'sec_acct101_nk_a',
      sectionCode: 'ACCT101-NK',
      courseId: 'course_acc_101',
      courseCode: 'ACCT-101',
      courseName: 'Principles of Accounting I',
      campusId: 'nekemte',
      academicYear: '2025/2026',
      semester: '1',
      instructorId: 'inst_3',
      instructorName: 'Mr. Tolosa Gemechu',
      room: 'Room 104',
      schedule: 'Mon / Wed 08:30 AM - 11:00 AM',
      capacity: 35,
      enrolledStudentIds: [],
      status: 'ACTIVE',
      createdAt: '2026-01-15T09:00:00.000Z'
    }
  ],
  attendanceSessions: [],
  attendanceRecords: [],
  rooms: [
    {
      id: 'room_dd_301',
      code: 'DD-H301',
      name: 'Hall 301 - Main Lecture Amphitheater',
      campusId: 'dire_dawa',
      building: 'Main Academic Block',
      floor: 'Floor 3',
      capacity: 80,
      type: 'LECTURE_HALL',
      active: true,
      facilities: ['Projector', 'Audio System', 'Wi-Fi', 'Air Conditioning'],
      createdAt: '2026-01-10T08:00:00.000Z'
    },
    {
      id: 'room_dd_lab2',
      code: 'DD-LAB2',
      name: 'Computer Lab 2 - Software Dev',
      campusId: 'dire_dawa',
      building: 'Tech Wing',
      floor: 'Floor 2',
      capacity: 40,
      type: 'COMPUTER_LAB',
      active: true,
      facilities: ['40 Workstations', 'High-speed LAN', 'Projector', 'Smart Board'],
      createdAt: '2026-01-10T08:00:00.000Z'
    },
    {
      id: 'room_dd_101',
      code: 'DD-R101',
      name: 'Classroom 101',
      campusId: 'dire_dawa',
      building: 'Main Academic Block',
      floor: 'Floor 1',
      capacity: 50,
      type: 'CLASSROOM',
      active: true,
      facilities: ['Whiteboard', 'Projector'],
      createdAt: '2026-01-10T08:00:00.000Z'
    },
    {
      id: 'room_dd_102',
      code: 'DD-R102',
      name: 'Classroom 102',
      campusId: 'dire_dawa',
      building: 'Main Academic Block',
      floor: 'Floor 1',
      capacity: 50,
      type: 'CLASSROOM',
      active: true,
      facilities: ['Whiteboard', 'Projector'],
      createdAt: '2026-01-10T08:00:00.000Z'
    },
    {
      id: 'room_dd_hlab',
      code: 'DD-HLAB',
      name: 'Health Science Clinical Lab',
      campusId: 'dire_dawa',
      building: 'Health Science Wing',
      floor: 'Floor 1',
      capacity: 35,
      type: 'LABORATORY',
      active: true,
      facilities: ['Anatomical Models', 'Clinical Kits', 'Sterilization Unit'],
      createdAt: '2026-01-10T08:00:00.000Z'
    },
    {
      id: 'room_nk_104',
      code: 'NK-R104',
      name: 'Room 104 - Lecture Room',
      campusId: 'nekemte',
      building: 'Academic Block A',
      floor: 'Floor 1',
      capacity: 45,
      type: 'CLASSROOM',
      active: true,
      facilities: ['Whiteboard', 'Projector', 'Wi-Fi'],
      createdAt: '2026-01-12T08:00:00.000Z'
    },
    {
      id: 'room_nk_lab1',
      code: 'NK-LAB1',
      name: 'Nekemte Central Computing Lab',
      campusId: 'nekemte',
      building: 'Academic Block B',
      floor: 'Floor 2',
      capacity: 40,
      type: 'COMPUTER_LAB',
      active: true,
      facilities: ['35 Workstations', 'Gigabit Switch', 'Projector'],
      createdAt: '2026-01-12T08:00:00.000Z'
    },
    {
      id: 'room_nk_halla',
      code: 'NK-HALLA',
      name: 'Hall A - Conference & Lecture',
      campusId: 'nekemte',
      building: 'Academic Block A',
      floor: 'Floor 2',
      capacity: 75,
      type: 'LECTURE_HALL',
      active: true,
      facilities: ['Sound System', 'Dual Projectors'],
      createdAt: '2026-01-12T08:00:00.000Z'
    }
  ],
  timetableEntries: [
    {
      id: 'tt_acct101_dd_mon',
      campusId: 'dire_dawa',
      academicYear: '2025/2026',
      semester: '1',
      sectionId: 'sec_acct101_dd_a',
      sectionCode: 'ACCT101-A',
      courseId: 'course_acc_101',
      courseCode: 'ACCT-101',
      courseName: 'Principles of Accounting I',
      instructorId: 'inst_1',
      instructorName: 'Dr. Dawit Bekele',
      roomId: 'room_dd_301',
      roomCode: 'DD-H301',
      roomName: 'Hall 301 - Main Lecture Amphitheater',
      dayOfWeek: 'MONDAY',
      startTime: '09:00',
      endTime: '11:30',
      status: 'ACTIVE',
      remarks: 'Primary lecture slot',
      createdAt: '2026-01-15T09:00:00.000Z'
    },
    {
      id: 'tt_acct101_dd_wed',
      campusId: 'dire_dawa',
      academicYear: '2025/2026',
      semester: '1',
      sectionId: 'sec_acct101_dd_a',
      sectionCode: 'ACCT101-A',
      courseId: 'course_acc_101',
      courseCode: 'ACCT-101',
      courseName: 'Principles of Accounting I',
      instructorId: 'inst_1',
      instructorName: 'Dr. Dawit Bekele',
      roomId: 'room_dd_301',
      roomCode: 'DD-H301',
      roomName: 'Hall 301 - Main Lecture Amphitheater',
      dayOfWeek: 'WEDNESDAY',
      startTime: '09:00',
      endTime: '11:30',
      status: 'ACTIVE',
      remarks: 'Primary lecture slot',
      createdAt: '2026-01-15T09:00:00.000Z'
    },
    {
      id: 'tt_cs101_dd_tue',
      campusId: 'dire_dawa',
      academicYear: '2025/2026',
      semester: '1',
      sectionId: 'sec_cs101_dd_a',
      sectionCode: 'CS101-A',
      courseId: 'course_cs_101',
      courseCode: 'CS-101',
      courseName: 'Introduction to Computing',
      instructorId: 'inst_2',
      instructorName: 'Eng. Tigist Haile',
      roomId: 'room_dd_lab2',
      roomCode: 'DD-LAB2',
      roomName: 'Computer Lab 2 - Software Dev',
      dayOfWeek: 'TUESDAY',
      startTime: '14:00',
      endTime: '16:30',
      status: 'ACTIVE',
      remarks: 'Practical lab session',
      createdAt: '2026-01-15T09:00:00.000Z'
    },
    {
      id: 'tt_cs101_dd_thu',
      campusId: 'dire_dawa',
      academicYear: '2025/2026',
      semester: '1',
      sectionId: 'sec_cs101_dd_a',
      sectionCode: 'CS101-A',
      courseId: 'course_cs_101',
      courseCode: 'CS-101',
      courseName: 'Introduction to Computing',
      instructorId: 'inst_2',
      instructorName: 'Eng. Tigist Haile',
      roomId: 'room_dd_lab2',
      roomCode: 'DD-LAB2',
      roomName: 'Computer Lab 2 - Software Dev',
      dayOfWeek: 'THURSDAY',
      startTime: '14:00',
      endTime: '16:30',
      status: 'ACTIVE',
      remarks: 'Practical lab session',
      createdAt: '2026-01-15T09:00:00.000Z'
    },
    {
      id: 'tt_acct101_nk_mon',
      campusId: 'nekemte',
      academicYear: '2025/2026',
      semester: '1',
      sectionId: 'sec_acct101_nk_a',
      sectionCode: 'ACCT101-NK',
      courseId: 'course_acc_101',
      courseCode: 'ACCT-101',
      courseName: 'Principles of Accounting I',
      instructorId: 'inst_3',
      instructorName: 'Mr. Tolosa Gemechu',
      roomId: 'room_nk_104',
      roomCode: 'NK-R104',
      roomName: 'Room 104 - Lecture Room',
      dayOfWeek: 'MONDAY',
      startTime: '08:30',
      endTime: '11:00',
      status: 'ACTIVE',
      remarks: 'Lecture & tutorial session',
      createdAt: '2026-01-15T09:00:00.000Z'
    },
    {
      id: 'tt_acct101_nk_wed',
      campusId: 'nekemte',
      academicYear: '2025/2026',
      semester: '1',
      sectionId: 'sec_acct101_nk_a',
      sectionCode: 'ACCT101-NK',
      courseId: 'course_acc_101',
      courseCode: 'ACCT-101',
      courseName: 'Principles of Accounting I',
      instructorId: 'inst_3',
      instructorName: 'Mr. Tolosa Gemechu',
      roomId: 'room_nk_104',
      roomCode: 'NK-R104',
      roomName: 'Room 104 - Lecture Room',
      dayOfWeek: 'WEDNESDAY',
      startTime: '08:30',
      endTime: '11:00',
      status: 'ACTIVE',
      remarks: 'Lecture & tutorial session',
      createdAt: '2026-01-15T09:00:00.000Z'
    }
  ],
  lmsResources: [
    {
      id: 'res_acct101_syl',
      courseId: 'course_acc_101',
      courseCode: 'ACCT-101',
      courseName: 'Principles of Accounting I',
      sectionId: 'sec_acct101_dd_a',
      sectionCode: 'ACCT101-A',
      campusId: 'dire_dawa',
      academicYear: '2025/2026',
      semester: '1',
      instructorId: 'inst_1',
      instructorName: 'Dr. Dawit Bekele',
      title: 'Course Syllabus & Semester Policy (2025/2026)',
      description: 'Official course outline, grading distribution, attendance policy, and lecture plan.',
      category: 'SYLLABUS',
      fileUrl: '/documents/ACCT101_Syllabus_2026.pdf',
      fileName: 'ACCT101_Syllabus_2026.pdf',
      fileSize: 452000,
      fileType: 'application/pdf',
      isPublished: true,
      downloadsCount: 38,
      createdAt: '2026-01-16T08:00:00.000Z'
    },
    {
      id: 'res_acct101_ch1',
      courseId: 'course_acc_101',
      courseCode: 'ACCT-101',
      courseName: 'Principles of Accounting I',
      sectionId: 'sec_acct101_dd_a',
      sectionCode: 'ACCT101-A',
      campusId: 'dire_dawa',
      academicYear: '2025/2026',
      semester: '1',
      instructorId: 'inst_1',
      instructorName: 'Dr. Dawit Bekele',
      title: 'Chapter 1: The Accounting Equation & Transaction Analysis',
      description: 'Slide deck covering Assets, Liabilities, Equity and Double-Entry book-keeping principles.',
      category: 'LECTURE_SLIDES',
      fileUrl: '/documents/ACCT101_Ch1_Slides.pdf',
      fileName: 'ACCT101_Ch1_Slides.pdf',
      fileSize: 1240000,
      fileType: 'application/pdf',
      isPublished: true,
      downloadsCount: 42,
      createdAt: '2026-01-18T10:00:00.000Z'
    },
    {
      id: 'res_cs101_ch1',
      courseId: 'course_cs_101',
      courseCode: 'CS-101',
      courseName: 'Introduction to Computing',
      sectionId: 'sec_cs101_dd_a',
      sectionCode: 'CS101-A',
      campusId: 'dire_dawa',
      academicYear: '2025/2026',
      semester: '1',
      instructorId: 'inst_2',
      instructorName: 'Eng. Tigist Haile',
      title: 'Chapter 1: Computer Hardware Architecture & Number Systems',
      description: 'Binary, Hexadecimal arithmetic and CPU von Neumann architecture.',
      category: 'LECTURE_SLIDES',
      fileUrl: '/documents/CS101_Ch1_Architecture.pdf',
      fileName: 'CS101_Ch1_Architecture.pdf',
      fileSize: 980000,
      fileType: 'application/pdf',
      isPublished: true,
      downloadsCount: 54,
      createdAt: '2026-01-19T09:30:00.000Z'
    }
  ],
  lmsAnnouncements: [
    {
      id: 'ann_acct101_1',
      courseId: 'course_acc_101',
      courseCode: 'ACCT-101',
      courseName: 'Principles of Accounting I',
      sectionId: 'sec_acct101_dd_a',
      sectionCode: 'ACCT101-A',
      campusId: 'dire_dawa',
      academicYear: '2025/2026',
      semester: '1',
      instructorId: 'inst_1',
      instructorName: 'Dr. Dawit Bekele',
      title: 'Welcome to ACCT-101 & Laboratory Schedules',
      content: 'Please ensure you review Chapter 1 slides before Wednesday session. Office hours are Mon/Wed 2-4 PM.',
      isPinned: true,
      priority: 'NORMAL',
      createdAt: '2026-01-16T08:30:00.000Z'
    }
  ],
  lmsAssignments: [
    {
      id: 'asn_acct101_1',
      sectionId: 'sec_acct101_dd_a',
      sectionCode: 'ACCT101-A',
      courseId: 'course_acc_101',
      courseCode: 'ACCT-101',
      courseName: 'Principles of Accounting I',
      campusId: 'dire_dawa',
      academicYear: '2025/2026',
      semester: '1',
      instructorId: 'inst_1',
      instructorName: 'Dr. Dawit Bekele',
      title: 'Assignment 1: General Journal Entries & Trial Balance',
      instructions: 'Record the 15 transactions in the attached ledger sheet and balance the debits and credits.',
      maxScore: 10,
      dueDate: '2026-09-15T23:59:59.000Z',
      allowLateSubmissions: true,
      attachmentUrl: '/documents/ACCT101_Assignment1_Ledger.pdf',
      attachmentFileName: 'ACCT101_Assignment1_Ledger.pdf',
      status: 'PUBLISHED',
      createdAt: '2026-01-20T10:00:00.000Z'
    }
  ],
  lmsSubmissions: [],
  digitalLibrary: [
    {
      id: 'lib_cs_db',
      title: 'Database System Concepts (7th Edition)',
      author: 'Silberschatz, Korth & Sudarshan',
      category: 'COMPUTER_SCIENCE',
      edition: '2024 Global Edition',
      publicationYear: 2024,
      pages: 1376,
      isbn: '978-0078022159',
      format: 'PDF',
      fileUrl: '/documents/Database_System_Concepts.pdf',
      coverUrl: '/logo.png',
      description: 'Comprehensive academic textbook covering relational algebra, indexing, query optimization, NoSQL, and ACID transactions.',
      targetPrograms: ['prog_cs_degree'],
      downloadsCount: 142,
      active: true,
      uploadedBy: 'Office of Academic Library',
      createdAt: '2026-01-10T08:00:00.000Z'
    },
    {
      id: 'lib_bus_acc',
      title: 'Financial Accounting & Reporting for Higher Institutions in Ethiopia',
      author: 'Ato Solomon Tadesse & ACCA Global',
      category: 'BUSINESS',
      edition: '2025 Revised Edition',
      publicationYear: 2025,
      pages: 640,
      isbn: '978-9994451201',
      format: 'PDF',
      fileUrl: '/documents/Financial_Accounting_Ethiopia.pdf',
      coverUrl: '/logo.png',
      description: 'Financial reporting guidelines, inventory valuation, and Ethiopian tax compliance directives.',
      targetPrograms: ['prog_acc_degree', 'prog_mgt_degree'],
      downloadsCount: 215,
      active: true,
      uploadedBy: 'Office of Academic Library',
      createdAt: '2026-01-10T08:00:00.000Z'
    },
    {
      id: 'lib_tvet_elec',
      title: 'TVET Level IV Electrical Installation & Industrial Automation',
      author: 'Ministry of Innovation & Technology (MInT)',
      category: 'TVET',
      edition: 'Official National Curriculum Guide',
      publicationYear: 2024,
      pages: 450,
      format: 'PDF',
      fileUrl: '/documents/TVET_Electrical_Installation.pdf',
      coverUrl: '/logo.png',
      description: 'Practical competency manual for industrial wiring, PLC automation, and workplace occupational safety.',
      targetPrograms: ['tvet_it_support'],
      downloadsCount: 184,
      active: true,
      uploadedBy: 'Office of Academic Library',
      createdAt: '2026-01-10T08:00:00.000Z'
    },
    {
      id: 'lib_exam_exit',
      title: 'Higher Education National Exit Exam Review & Past Model Papers',
      author: 'Ministry of Education (MoE)',
      category: 'PAST_EXAMS',
      edition: '2025/2026 Edition',
      publicationYear: 2025,
      pages: 320,
      format: 'PDF',
      fileUrl: '/documents/MoE_Exit_Exam_Model_Papers.pdf',
      coverUrl: '/logo.png',
      description: 'Comprehensive review questions, solved solutions, and examination blueprints for Degree candidates.',
      targetPrograms: ['prog_cs_degree', 'prog_acc_degree'],
      downloadsCount: 390,
      active: true,
      uploadedBy: 'Office of Academic Library',
      createdAt: '2026-01-10T08:00:00.000Z'
    }
  ],
  fixedAssets: initialFixedAssets,
  assetTransfers: initialAssetTransfers,
  assetMaintenanceLogs: initialAssetMaintenanceLogs,
  consumableMaterials: initialConsumableMaterials,
  stockTransactions: initialStockTransactions,
  assetLocations: initialAssetLocations,
  responsiblePersons: initialResponsiblePersons,
  masterCategories: initialMasterCategories,
  masterAssetTypes: initialMasterAssetTypes,
  masterDepartments: initialMasterDepartments,
  masterBuildings: initialMasterBuildings,
  masterFloors: initialMasterFloors,
  masterUnits: initialMasterUnits,
  masterConditions: initialMasterConditions,
  masterStatuses: initialMasterStatuses
};

let memoryDb: DatabaseSchema = JSON.parse(JSON.stringify(initialSeedData));

// Persistent file initialization
function loadDb(): DatabaseSchema {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      const loaded = JSON.parse(data);
      // Preserve loaded state, fallback to seed where empty, and ensure adminUsers have passwordHashes
      const loadedAdminUsers = (loaded.adminUsers && loaded.adminUsers.length > 0)
        ? loaded.adminUsers.map((u: any) => ({
            ...u,
            passwordHash: u.passwordHash || '$2b$10$1euIU2m2HSmJBZg.yOe5NOQQ1iEd.Be.fAeelbM.EOh.rSmKRg5Ei'
          }))
        : initialSeedData.adminUsers;

      memoryDb = {
        ...loaded,
        campuses: (loaded.campuses && loaded.campuses.length > 0) ? loaded.campuses : initialSeedData.campuses,
        programs: (loaded.programs && loaded.programs.length > 0) ? loaded.programs : initialSeedData.programs,
        adminUsers: loadedAdminUsers,
        settings: { ...initialSeedData.settings, ...(loaded.settings || {}) },
        botSessions: loaded.botSessions || [],
        news: loaded.news || initialSeedData.news,
        events: loaded.events || initialSeedData.events,
        announcements: loaded.announcements || initialSeedData.announcements,
        homepage: loaded.homepage || initialSeedData.homepage,
        mediaLibrary: loaded.mediaLibrary || initialSeedData.mediaLibrary,
        courses: loaded.courses || initialSeedData.courses,
        tvetModules: loaded.tvetModules || initialSeedData.tvetModules,
        courseResults: loaded.courseResults || [],
        tvetModuleResults: loaded.tvetModuleResults || [],
        semesterResults: loaded.semesterResults || [],
        cumulativeResults: loaded.cumulativeResults || [],
        gradeScales: loaded.gradeScales || initialSeedData.gradeScales,
        resultImports: loaded.resultImports || [],
        academicDocuments: loaded.academicDocuments || [],
        instructors: (loaded.instructors && loaded.instructors.length > 0) ? loaded.instructors : initialSeedData.instructors,
        classSections: (loaded.classSections && loaded.classSections.length > 0) ? loaded.classSections : initialSeedData.classSections,
        attendanceSessions: loaded.attendanceSessions || [],
        attendanceRecords: loaded.attendanceRecords || [],
        rooms: (loaded.rooms && loaded.rooms.length > 0) ? loaded.rooms : initialSeedData.rooms,
        timetableEntries: (loaded.timetableEntries && loaded.timetableEntries.length > 0) ? loaded.timetableEntries : initialSeedData.timetableEntries,
        institutionalNotifications: loaded.institutionalNotifications || [],
        notificationRecipients: loaded.notificationRecipients || [],
        courseRegistrations: loaded.courseRegistrations || [],
        assessmentComponents: loaded.assessmentComponents || [],
        assessmentScores: loaded.assessmentScores || [],
        clearances: loaded.clearances || [],
        graduationRecords: loaded.graduationRecords || [],
        documentRequests: loaded.documentRequests || [],
        studentCharges: loaded.studentCharges || [],
        financialAdjustments: loaded.financialAdjustments || [],
        paymentAllocations: loaded.paymentAllocations || [],
        lmsResources: (loaded.lmsResources && loaded.lmsResources.length > 0) ? loaded.lmsResources : initialSeedData.lmsResources,
        lmsAnnouncements: (loaded.lmsAnnouncements && loaded.lmsAnnouncements.length > 0) ? loaded.lmsAnnouncements : initialSeedData.lmsAnnouncements,
        lmsAssignments: (loaded.lmsAssignments && loaded.lmsAssignments.length > 0) ? loaded.lmsAssignments : initialSeedData.lmsAssignments,
        lmsSubmissions: loaded.lmsSubmissions || [],
        digitalLibrary: (loaded.digitalLibrary && loaded.digitalLibrary.length > 0) ? loaded.digitalLibrary : initialSeedData.digitalLibrary,
        fixedAssets: (loaded.fixedAssets && loaded.fixedAssets.length > 0) ? loaded.fixedAssets : initialSeedData.fixedAssets,
        assetTransfers: (loaded.assetTransfers && loaded.assetTransfers.length > 0) ? loaded.assetTransfers : initialSeedData.assetTransfers,
        assetMaintenanceLogs: (loaded.assetMaintenanceLogs && loaded.assetMaintenanceLogs.length > 0) ? loaded.assetMaintenanceLogs : initialSeedData.assetMaintenanceLogs,
        consumableMaterials: (loaded.consumableMaterials && loaded.consumableMaterials.length > 0) ? loaded.consumableMaterials : initialSeedData.consumableMaterials,
        stockTransactions: (loaded.stockTransactions && loaded.stockTransactions.length > 0) ? loaded.stockTransactions : initialSeedData.stockTransactions,
        assetLocations: (loaded.assetLocations && loaded.assetLocations.length > 0) ? loaded.assetLocations : initialSeedData.assetLocations,
        responsiblePersons: (loaded.responsiblePersons && loaded.responsiblePersons.length > 0) ? loaded.responsiblePersons : initialSeedData.responsiblePersons,
        masterCategories: (loaded.masterCategories && loaded.masterCategories.length > 0) ? loaded.masterCategories : initialSeedData.masterCategories,
        masterAssetTypes: (loaded.masterAssetTypes && loaded.masterAssetTypes.length > 0) ? loaded.masterAssetTypes : initialSeedData.masterAssetTypes,
        masterDepartments: (loaded.masterDepartments && loaded.masterDepartments.length > 0) ? loaded.masterDepartments : initialSeedData.masterDepartments,
        masterBuildings: (loaded.masterBuildings && loaded.masterBuildings.length > 0) ? loaded.masterBuildings : initialSeedData.masterBuildings,
        masterFloors: (loaded.masterFloors && loaded.masterFloors.length > 0) ? loaded.masterFloors : initialSeedData.masterFloors,
        masterUnits: (loaded.masterUnits && loaded.masterUnits.length > 0) ? loaded.masterUnits : initialSeedData.masterUnits,
        masterConditions: (loaded.masterConditions && loaded.masterConditions.length > 0) ? loaded.masterConditions : initialSeedData.masterConditions,
        masterStatuses: (loaded.masterStatuses && loaded.masterStatuses.length > 0) ? loaded.masterStatuses : initialSeedData.masterStatuses
      };
      // Ensure mock dummy students with old ids like std_001 are cleaned if user cleared mock data
      memoryDb.students = (memoryDb.students || []).filter((s) => !s.id.startsWith('std_00'));
      memoryDb.payments = (memoryDb.payments || []).filter((p) => !p.id.startsWith('pay_00'));
      saveDb(memoryDb);
    } else {
      saveDb(initialSeedData);
    }
  } catch (err) {
    console.error('Failed to load DB file, using memory DB:', err);
  }
  return memoryDb;
}

function saveDb(data: DatabaseSchema): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    memoryDb = data;
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    if (process.env.NODE_ENV !== 'test') {
      saveToFirestore(data as any).catch((e) => console.error('Async Firestore sync error:', e));
    }
  } catch (err) {
    console.error('Failed to save DB file:', err);
  }
}

// Initial load from local file and Firestore
loadDb();

// Async initial sync from Firestore cloud if exists
if (process.env.NODE_ENV !== 'test') {
  loadFromFirestore().then((cloudData) => {
    if (cloudData && cloudData.students) {
      console.log('Successfully loaded cloud state from Firebase Firestore');
      memoryDb = {
        ...memoryDb,
        ...(cloudData as any),
        campuses: cloudData.campuses || memoryDb.campuses,
        programs: cloudData.programs || memoryDb.programs,
        settings: { ...memoryDb.settings, ...(cloudData.settings || {}) }
      };
      saveDb(memoryDb);
    }
  }).catch((e) => console.error('Firestore initial load error:', e));
}

export const db = {
  get(): DatabaseSchema {
    return memoryDb;
  },

  save(updater: (data: DatabaseSchema) => void): DatabaseSchema {
    updater(memoryDb);
    saveDb(memoryDb);
    return memoryDb;
  },

  resetToSeed(): DatabaseSchema {
    const seedCopy = JSON.parse(JSON.stringify(initialSeedData));
    saveDb(seedCopy);
    return memoryDb;
  },

  // Helper: Get campus-specific or default program fees
  getProgramFees(
    program: Program,
    campusId?: string
  ): { registrationFee: number; tuitionFee: number } {
    if (campusId && program.campusFees && program.campusFees[campusId]) {
      return program.campusFees[campusId];
    }
    return {
      registrationFee: program.registrationFee ?? 0,
      tuitionFee: program.tuitionFee ?? 0
    };
  },

  // Helper: Calculate Registration Fees with Decimal Safety & Referral Logic
  calculateFee(
    registrationFee: number,
    tuitionFee: number,
    referralCodeStr?: string,
    campusId?: string,
    programId?: string
  ): FeeBreakdown {
    let origReg = Math.max(0, registrationFee);
    let origTuition = Math.max(0, tuitionFee);

    if (programId) {
      const prog = memoryDb.programs.find((p) => p.id === programId);
      if (prog) {
        const fees = db.getProgramFees(prog, campusId);
        origReg = fees.registrationFee;
        origTuition = fees.tuitionFee;
      }
    }

    const subtotal = origReg + origTuition;

    if (!referralCodeStr || !referralCodeStr.trim()) {
      return {
        originalRegistrationFee: origReg,
        originalTuitionFee: origTuition,
        subtotal,
        discountAmount: 0,
        finalTotal: subtotal
      };
    }

    const cleanCode = referralCodeStr.trim().toUpperCase();
    const today = new Date().toISOString().split('T')[0];

    const campaign = memoryDb.referralCampaigns.find((c) => 
      c.code.trim().toUpperCase() === cleanCode
    );

    if (!campaign || campaign.status !== 'ACTIVE') {
      return {
        originalRegistrationFee: origReg,
        originalTuitionFee: origTuition,
        subtotal,
        discountAmount: 0,
        appliedReferralCode: undefined,
        finalTotal: subtotal
      };
    }

    if (campaign.usageLimit && campaign.usedCount >= campaign.usageLimit) {
      return { originalRegistrationFee: origReg, originalTuitionFee: origTuition, subtotal, discountAmount: 0, appliedReferralCode: undefined, finalTotal: subtotal };
    }

    if (campaign.startDate && today < campaign.startDate) {
      return { originalRegistrationFee: origReg, originalTuitionFee: origTuition, subtotal, discountAmount: 0, appliedReferralCode: undefined, finalTotal: subtotal };
    }

    if (campaign.expiryDate && today > campaign.expiryDate) {
      return { originalRegistrationFee: origReg, originalTuitionFee: origTuition, subtotal, discountAmount: 0, appliedReferralCode: undefined, finalTotal: subtotal };
    }

    if (campaign.campusIds && campaign.campusIds.length > 0 && campusId && campusId !== 'ALL_CAMPUSES' && campusId !== 'ALL') {
      if (!campaign.campusIds.includes(campusId) && !campaign.campusIds.includes('ALL_CAMPUSES')) {
        return { originalRegistrationFee: origReg, originalTuitionFee: origTuition, subtotal, discountAmount: 0, appliedReferralCode: undefined, finalTotal: subtotal };
      }
    }

    if (campaign.programIds && campaign.programIds.length > 0 && programId) {
      if (!campaign.programIds.includes(programId)) {
        return { originalRegistrationFee: origReg, originalTuitionFee: origTuition, subtotal, discountAmount: 0, appliedReferralCode: undefined, finalTotal: subtotal };
      }
    }

    if (campaign.targetPrograms && campaign.targetPrograms.length > 0 && programId) {
      const prog = memoryDb.programs.find((p) => p.id === programId);
      if (prog) {
        const studyLevel = prog.studyLevel;
        const isMatch = campaign.targetPrograms.some((tp) => {
          const tpStr = String(tp);
          if (tpStr === 'DEGREE' && studyLevel === 'DEGREE') return true;
          if ((tpStr === 'TVET' || tpStr === 'DIPLOMA') && studyLevel === 'DIPLOMA') return true;
          if ((tpStr === 'SHORT_TERM' || tpStr === 'SHORT_TRAINING') && studyLevel === 'SHORT_TRAINING') return true;
          return false;
        });
        if (!isMatch) {
          return { originalRegistrationFee: origReg, originalTuitionFee: origTuition, subtotal, discountAmount: 0, appliedReferralCode: undefined, finalTotal: subtotal };
        }
      }
    }

    let discount = 0;
    const isRegOnly = campaign.appliesTo === 'REGISTRATION_ONLY' || campaign.appliesTo === 'REGISTRATION_FEE_ONLY';
    const isTuitionOnly = campaign.appliesTo === 'TUITION_ONLY' || campaign.appliesTo === 'MONTHLY_TUITION_ONLY';
    const isFixed = campaign.discountType === 'FIXED' || campaign.discountType === 'FIXED_AMOUNT';

    if (isRegOnly) {
      if (!isFixed) {
        discount = (origReg * campaign.discountValue) / 100;
      } else {
        discount = Math.min(origReg, campaign.discountValue);
      }
    } else if (isTuitionOnly) {
      if (!isFixed) {
        discount = (origTuition * campaign.discountValue) / 100;
      } else {
        discount = Math.min(origTuition, campaign.discountValue);
      }
    } else {
      // BOTH
      if (!isFixed) {
        discount = (subtotal * campaign.discountValue) / 100;
      } else {
        if ((campaign as any).fixedApplicationRule === 'PER_FEE_ITEM') {
          discount = Math.min(origReg, campaign.discountValue) + Math.min(origTuition, campaign.discountValue);
        } else {
          discount = Math.min(subtotal, campaign.discountValue);
        }
      }
    }

    discount = Math.round(discount * 100) / 100;
    const finalTotal = Math.max(0, subtotal - discount);

    let discountPercentage = 0;
    if (campaign.discountType === 'PERCENTAGE') {
      discountPercentage = campaign.discountValue;
    } else if (origTuition > 0) {
      discountPercentage = Math.round((discount / origTuition) * 100);
    }

    return {
      originalRegistrationFee: origReg,
      originalTuitionFee: origTuition,
      subtotal,
      discountAmount: discount,
      discountPercentage,
      appliedReferralCode: campaign.code,
      finalTotal,
      flaggedForPaymentProcessing: true
    };
  },

  // Helper: Comprehensive Referral Validation and Calculation Function
  validateAndCalculateReferral(
    codeStr?: string,
    campusId?: string,
    programId?: string
  ) {
    const cleanCode = (codeStr || '').trim().toUpperCase();
    let origReg = 300;
    let origTuition = 1200;

    if (programId) {
      const prog = memoryDb.programs.find((p) => p.id === programId);
      if (prog) {
        const fees = db.getProgramFees(prog, campusId);
        origReg = fees.registrationFee;
        origTuition = fees.tuitionFee;
      }
    }

    const subtotal = origReg + origTuition;

    if (!cleanCode) {
      return {
        valid: false,
        code: '',
        message: 'No referral code entered.',
        originalRegistrationFee: origReg,
        originalTuitionFee: origTuition,
        subtotal,
        discountAmount: 0,
        discountPercentageApplied: 0,
        discountedTuitionFee: origTuition,
        finalTotal: subtotal,
        flaggedForPaymentProcessing: false
      };
    }

    const today = new Date().toISOString().split('T')[0];
    const campaign = memoryDb.referralCampaigns.find(
      (c) => c.code.trim().toUpperCase() === cleanCode
    );

    if (!campaign) {
      return {
        valid: false,
        code: cleanCode,
        message: `Referral code "${cleanCode}" does not exist in the database.`,
        originalRegistrationFee: origReg,
        originalTuitionFee: origTuition,
        subtotal,
        discountAmount: 0,
        discountPercentageApplied: 0,
        discountedTuitionFee: origTuition,
        finalTotal: subtotal,
        flaggedForPaymentProcessing: false
      };
    }

    if (campaign.status !== 'ACTIVE') {
      return {
        valid: false,
        code: cleanCode,
        campaign,
        message: `Referral code "${cleanCode}" is INACTIVE.`,
        originalRegistrationFee: origReg,
        originalTuitionFee: origTuition,
        subtotal,
        discountAmount: 0,
        discountPercentageApplied: 0,
        discountedTuitionFee: origTuition,
        finalTotal: subtotal,
        flaggedForPaymentProcessing: false
      };
    }

    if (campaign.usageLimit && campaign.usedCount >= campaign.usageLimit) {
      return {
        valid: false,
        code: cleanCode,
        campaign,
        message: `Referral code "${cleanCode}" has reached maximum usage capacity (${campaign.usedCount}/${campaign.usageLimit}).`,
        originalRegistrationFee: origReg,
        originalTuitionFee: origTuition,
        subtotal,
        discountAmount: 0,
        discountPercentageApplied: 0,
        discountedTuitionFee: origTuition,
        finalTotal: subtotal,
        flaggedForPaymentProcessing: false
      };
    }

    if (campaign.startDate && today < campaign.startDate) {
      return {
        valid: false,
        code: cleanCode,
        campaign,
        message: `Referral code "${cleanCode}" starts on ${campaign.startDate}.`,
        originalRegistrationFee: origReg,
        originalTuitionFee: origTuition,
        subtotal,
        discountAmount: 0,
        discountPercentageApplied: 0,
        discountedTuitionFee: origTuition,
        finalTotal: subtotal,
        flaggedForPaymentProcessing: false
      };
    }

    if (campaign.expiryDate && today > campaign.expiryDate) {
      return {
        valid: false,
        code: cleanCode,
        campaign,
        message: `Referral code "${cleanCode}" expired on ${campaign.expiryDate}.`,
        originalRegistrationFee: origReg,
        originalTuitionFee: origTuition,
        subtotal,
        discountAmount: 0,
        discountPercentageApplied: 0,
        discountedTuitionFee: origTuition,
        finalTotal: subtotal,
        flaggedForPaymentProcessing: false
      };
    }

    if (campaign.campusIds && campaign.campusIds.length > 0 && campusId && campusId !== 'ALL_CAMPUSES' && campusId !== 'ALL') {
      if (!campaign.campusIds.includes(campusId) && !campaign.campusIds.includes('ALL_CAMPUSES')) {
        return {
          valid: false,
          code: cleanCode,
          campaign,
          message: `Referral code "${cleanCode}" is restricted to specific campuses.`,
          originalRegistrationFee: origReg,
          originalTuitionFee: origTuition,
          subtotal,
          discountAmount: 0,
          discountPercentageApplied: 0,
          discountedTuitionFee: origTuition,
          finalTotal: subtotal,
          flaggedForPaymentProcessing: false
        };
      }
    }

    if (campaign.programIds && campaign.programIds.length > 0 && programId) {
      if (!campaign.programIds.includes(programId)) {
        return {
          valid: false,
          code: cleanCode,
          campaign,
          message: `Referral code "${cleanCode}" is restricted to specific academic programs.`,
          originalRegistrationFee: origReg,
          originalTuitionFee: origTuition,
          subtotal,
          discountAmount: 0,
          discountPercentageApplied: 0,
          discountedTuitionFee: origTuition,
          finalTotal: subtotal,
          flaggedForPaymentProcessing: false
        };
      }
    }

    if (campaign.targetPrograms && campaign.targetPrograms.length > 0 && programId) {
      const prog = memoryDb.programs.find((p) => p.id === programId);
      if (prog) {
        const studyLevel = prog.studyLevel;
        const isMatch = campaign.targetPrograms.some((tp) => {
          const tpStr = String(tp);
          if (tpStr === 'DEGREE' && studyLevel === 'DEGREE') return true;
          if ((tpStr === 'TVET' || tpStr === 'DIPLOMA') && studyLevel === 'DIPLOMA') return true;
          if ((tpStr === 'SHORT_TERM' || tpStr === 'SHORT_TRAINING') && studyLevel === 'SHORT_TRAINING') return true;
          return false;
        });
        if (!isMatch) {
          return {
            valid: false,
            code: cleanCode,
            campaign,
            message: `Referral code "${cleanCode}" is restricted to ${campaign.targetPrograms.join(', ')} level programs.`,
            originalRegistrationFee: origReg,
            originalTuitionFee: origTuition,
            subtotal,
            discountAmount: 0,
            discountPercentageApplied: 0,
            discountedTuitionFee: origTuition,
            finalTotal: subtotal,
            flaggedForPaymentProcessing: false
          };
        }
      }
    }

    // Code is valid! Calculate fee using calculateFee logic
    const fees = db.calculateFee(origReg, origTuition, cleanCode, campusId, programId);
    
    let discountedTuitionFee = origTuition;
    const isRegOnly = campaign.appliesTo === 'REGISTRATION_ONLY' || campaign.appliesTo === 'REGISTRATION_FEE_ONLY';
    const isTuitionOnly = campaign.appliesTo === 'TUITION_ONLY' || campaign.appliesTo === 'MONTHLY_TUITION_ONLY';
    
    if (isRegOnly) {
      discountedTuitionFee = origTuition;
    } else if (isTuitionOnly) {
      discountedTuitionFee = Math.max(0, origTuition - fees.discountAmount);
    } else {
      if (campaign.discountType === 'PERCENTAGE') {
        const tuitionDiscount = (origTuition * campaign.discountValue) / 100;
        discountedTuitionFee = Math.max(0, origTuition - tuitionDiscount);
      } else {
        discountedTuitionFee = Math.max(0, origTuition - Math.min(origTuition, fees.discountAmount));
      }
    }

    const discountText = campaign.discountType === 'PERCENTAGE'
      ? `${campaign.discountValue}% discount (-${fees.discountAmount} ETB)`
      : `${fees.discountAmount} ETB fixed discount`;

    return {
      valid: true,
      code: cleanCode,
      campaign,
      message: `Referral code "${cleanCode}" applied successfully! Discount: ${discountText}.`,
      originalRegistrationFee: origReg,
      originalTuitionFee: origTuition,
      subtotal,
      discountType: campaign.discountType,
      discountValue: campaign.discountValue,
      discountPercentageApplied: fees.discountPercentage || 0,
      discountAmount: fees.discountAmount,
      discountedTuitionFee,
      finalTotal: fees.finalTotal,
      appliedReferralCode: cleanCode,
      flaggedForPaymentProcessing: true
    };
  },

  // Helper: Generate Application Number OLB-YYYY-XXXXXX
  generateApplicationNumber(): string {
    const year = new Date().getFullYear();
    const count = memoryDb.students.length + 1001;
    return `OLB-${year}-${String(count).padStart(6, '0')}`;
  }
};

