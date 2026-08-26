import React, { useState, useEffect, useRef } from 'react';
import { safeFetchJson, renderText } from '../lib/api';
import { Campus, Program, Entrance } from '../types';
import { CollegeLogo } from './CollegeLogo';
import { optimizeImageFile, formatFileSize, OptimizedImageResult } from '../utils/imageOptimizer';
import { 
  Send, 
  CheckCircle2, 
  ChevronRight, 
  User, 
  Phone, 
  MapPin, 
  Tag, 
  Globe, 
  Upload, 
  CreditCard, 
  Check, 
  Clock, 
  Loader2,
  FileText,
  GraduationCap,
  Award,
  BookOpen,
  Building2,
  Sparkles,
  Bot,
  ShieldCheck,
  Calendar,
  Layers,
  ArrowRight,
  ExternalLink,
  RefreshCw,
  Search,
  CheckCircle,
  XCircle,
  Megaphone,
  Copy,
  AlertTriangle
} from 'lucide-react';

type Language = 'en' | 'am' | 'om';
type ActiveTab = 'DASHBOARD' | 'APPLY' | 'SIS' | 'AI_SUITE' | 'CAMPUSES';

interface FeeCalculation {
  registrationFee: number;
  tuitionFee: number;
  baseFee: number;
  discount: number;
  totalFee: number;
  currency: string;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  time: string;
}

const TRANSLATIONS = {
  en: {
    collegeName: 'OL-BRIGHT INTERNATIONAL COLLEGE',
    motto: 'SECURE YOUR FUTURE',
    portalTitle: 'Digital Campus Portal',
    step1Title: '1. Academic Choice & Intake',
    campusLabel: 'Campus Location',
    selectCampus: 'Select College Campus...',
    studyLevelLabel: 'Degree / Program Level',
    selectStudyLevel: 'Select Program Level...',
    degree: 'BSc / BA Degree Program',
    diploma: 'TVET / Diploma Program',
    shortTraining: 'Short-Term Certificate Course',
    programLabel: 'Academic Program',
    selectProgram: 'Select Academic Program...',
    step2Title: '2. Student Personal Information',
    fullNameLabel: 'Full Name (First, Middle, Last)',
    fullNamePlaceholder: 'e.g. Caalaa Badhaasaa Tolaa',
    phoneLabel: 'Phone Number',
    phonePlaceholder: 'e.g. +251 91 123 4567',
    residenceLabel: 'Current Residence (City / Zone)',
    residencePlaceholder: 'e.g. Dire Dawa / Nekemte / Addis Ababa',
    
    // Grade 12
    stepGrade12Title: '3. Grade 12 Academic History',
    grade12YearLabel: 'Grade 12 Completion Year',
    grade12YearPlaceholder: 'e.g. 2016 E.C. / 2024',
    grade12StatusLabel: 'Grade 12 Result / Status',
    grade12StatusPlaceholder: 'e.g. PASSED (Score: 380)',
    grade12DocLabel: 'Upload Grade 12 Transcript / Certificate (Allowed)',
    
    // Entrance Exam
    stepEntranceTitle: '4. National / College Entrance Exam',
    entranceTakenLabel: 'Have you taken the Entrance Exam?',
    entranceTakenYes: 'YES - I have taken the Entrance Exam',
    entranceTakenNo: 'NO - I have not taken it',
    entranceYearLabel: 'Entrance Exam Year',
    entranceYearPlaceholder: 'e.g. 2016 E.C. / 2024',
    entranceScoreLabel: 'Entrance Exam Score',
    entranceScorePlaceholder: 'e.g. 385',
    entranceNoUploadNotice: '📌 Entrance exam results are processed as DATA only. File upload is NOT required or permitted.',

    step3Title: '5. Referral / Promotional Discount',
    promoLabel: 'Referral or Promo Code (Optional)',
    promoPlaceholder: 'e.g. OLB2026',
    applyPromo: 'Apply Code',
    promoApplied: 'Referral discount applied!',
    invalidPromo: 'Invalid referral code',
    continueToPayment: 'Verify & Calculate Tuition Fee',
    
    // Payment Step
    paymentTitle: '6. Tuition Breakdown & Receipt Upload',
    regFeeLabel: 'Registration Fee:',
    tuitionFeeLabel: 'First Month Tuition:',
    baseFeeLabel: 'Subtotal:',
    discountLabel: 'Discount Applied:',
    totalFeeLabel: 'TOTAL AMOUNT DUE (ETB):',
    uploadReceiptLabel: 'Upload Payment Receipt / Bank Transfer Screenshot',
    receiptPlaceholder: 'Click or drop payment receipt image...',
    submitRegistration: 'Submit Application',
    submittingRegistration: 'Submitting your application...',

    // Success Step
    successTitle: 'APPLICATION SUBMITTED SUCCESSFULLY',
    successMsg: 'Your application has been received by OL-BRIGHT International College.',
    verificationNotice: 'Your application has been successfully submitted and is now awaiting verification.',
    appNumberLabel: 'Application Number',
    paymentVerificationLabel: 'Payment Verification',
    paymentStatusPending: 'Pending Verification',
    getUpdatesTelegram: 'Get updates through Telegram',
    getUpdatesTelegramDesc: 'Connect your Telegram account to receive real-time admission and payment updates directly on your phone.',
    connectTelegram: 'CONNECT TELEGRAM',
    continueWithoutTelegram: 'CONTINUE WITHOUT TELEGRAM',
    continueWithoutTelegramNote: 'Your application has been submitted successfully.',
    telegramConnected: '✓ Telegram Connected',
    telegramConnectedDesc: 'Your application updates can now be sent through Telegram.',
    viewApplicationStatus: 'VIEW APPLICATION STATUS',
    doneButton: 'DONE / RETURN HOME',
    copiedAppNum: 'Copied!',
    copyAppNum: 'Copy Number',
    backToChat: 'Return to Telegram Bot',
    
    // Error Handling
    submissionFailedTitle: 'Application submission failed',
    submissionFailedRetry: 'Please check your information and try again.',
    duplicateErrorMsg: 'An active application with this phone number or Telegram account already exists. Please check your application status or contact the admissions office.',
    fileTooLarge: 'Receipt image size exceeds the maximum limit (15 MB). Please select a smaller photo or compress the file.',
    
    // Image Minimizer & Standardizer
    optimizingImage: 'Standardizing & minimizing image size...',
    optimizedBadge: 'Standardized & Minimized',
    standardSize: 'Standard Size',
    reductionLabel: 'saved',
    changeReceiptFile: 'Tap to change image',

    // Status
    checkingCode: 'Validating with AI...',
    calculating: 'Calculating Tuition Fee...'
  },
  am: {
    collegeName: 'ኦል-ብራይት ኢንተርናሽናል ኮሌጅ',
    motto: 'SECURE YOUR FUTURE',
    portalTitle: 'ዲጂታል ካምፓስ ፖርታል',
    step1Title: '1. የትምህርት መስክና ካምፓስ',
    campusLabel: 'ካምፓስ',
    selectCampus: 'ካምፓስ ይምረጡ...',
    studyLevelLabel: 'የትምህርት ደረጃ',
    selectStudyLevel: 'የትምህርት ደረጃ ይምረጡ...',
    degree: 'የመጀመሪያ ዲግሪ (BSc / BA)',
    diploma: 'ዲፕሎማ / TVET',
    shortTraining: 'አጭር ስልጠና',
    programLabel: 'የትምህርት ፕሮግራም',
    selectProgram: 'ፕሮግራም ይምረጡ...',
    step2Title: '2. የተማሪ የግል መረጃ',
    fullNameLabel: 'ሙሉ ስም',
    fullNamePlaceholder: 'ምሳሌ፡ አበበ ከበደ ተሰማ',
    phoneLabel: 'ስልክ ቁጥር',
    phonePlaceholder: 'ምሳሌ፡ +251 91 123 4567',
    residenceLabel: 'መኖሪያ ቦታ',
    residencePlaceholder: 'ምሳሌ፡ ድሬዳዋ / ነቀምቴ / አዲስ አበባ',

    // Grade 12
    stepGrade12Title: '3. የ12ኛ ክፍል ትምህርት መረጃ',
    grade12YearLabel: 'የ12ኛ ክፍል ያጠናቀቁበት ዓ.ም',
    grade12YearPlaceholder: 'ምሳሌ፡ 2016 ዓ.ም / 2024',
    grade12StatusLabel: 'የ12ኛ ክፍል ውጤት / ሁኔታ',
    grade12StatusPlaceholder: 'ምሳሌ፡ አልፌአለሁ (ውጤት፡ 380)',
    grade12DocLabel: 'የ12ኛ ክፍል ሰርተፊኬት / ትራንስክሪፕት ስቀል',

    // Entrance Exam
    stepEntranceTitle: '4. የመግቢያ ፈተና መረጃ',
    entranceTakenLabel: 'የመግቢያ ፈተና ወስደዋል?',
    entranceTakenYes: 'አዎ - ወስጃለሁ',
    entranceTakenNo: 'አልወሰድኩም',
    entranceYearLabel: 'ፈተና የወሰዱበት ዓ.ም',
    entranceYearPlaceholder: 'ምሳሌ፡ 2016 ዓ.ም',
    entranceScoreLabel: 'የፈተና ውጤት (Score)',
    entranceScorePlaceholder: 'ምሳሌ፡ 385',
    entranceNoUploadNotice: '📌 የመግቢያ ፈተና ውጤት በዳታ ብቻ ይመዝገባል። ፋይል መስቀል አያስፈልግም።',

    step3Title: '5. የቅናሽ/ሪፈራል ኮድ',
    promoLabel: 'የፕሮሞ/ሪፈራል ኮድ (ካለዎት)',
    promoPlaceholder: 'ምሳሌ፡ OLB2026',
    applyPromo: 'አረጋግጥ',
    promoApplied: 'ኮዱ ተቀባይነት አግኝቷል!',
    invalidPromo: 'ትክክለኛ ያልሆነ ኮድ',
    continueToPayment: 'ክፍያ አስላ እና ቀጥል',

    // Payment Step
    paymentTitle: '6. የክፍያ ማጠቃለያና ደረሰኝ',
    regFeeLabel: 'የምዝገባ ክፍያ:',
    tuitionFeeLabel: 'የወር ትምህርት ክፍያ:',
    baseFeeLabel: 'ጠቅላላ ድምር:',
    discountLabel: 'የተደረገ ቅናሽ:',
    totalFeeLabel: 'ጠቅላላ የሚከፈል (ብር):',
    uploadReceiptLabel: 'የደረሰኝ / የገንዘብ ማስተላለፊያ ፎቶ ስቀል',
    receiptPlaceholder: 'የደረሰኝ ፎቶ ይምረጡ...',
    submitRegistration: 'ማመልከቻውን ላክ',
    submittingRegistration: 'ማመልከቻዎ በመላክ ላይ ነው...',

    // Success Step
    successTitle: 'ማመልከቻው በስኬት ተልኳል',
    successMsg: 'ማመልከቻዎ በኦል-ብራይት ኢንተርናሽናል ኮሌጅ ተቀባይነት አግኝቷል።',
    verificationNotice: 'ማመልከቻዎ በስኬት የተላከ ሲሆን በአሁኑ ወቅት በማረጋገጥ ሂደት ላይ ነው።',
    appNumberLabel: 'የማመልከቻ ቁጥር',
    paymentVerificationLabel: 'የክፍያ ማረጋገጫ',
    paymentStatusPending: 'በማረጋገጥ ላይ (Pending)',
    getUpdatesTelegram: 'ዝመናዎችን በቴሌግራም ያግኙ',
    getUpdatesTelegramDesc: 'የማመልከቻዎን እና የቅበላዎን ወቅታዊ መረጃ በቅጽበት ለማግኘት ቴሌግራምዎን ያገናኙ።',
    connectTelegram: 'ቴሌግራም አገናኝ',
    continueWithoutTelegram: 'ያለ ቴሌግራም ቀጥል',
    continueWithoutTelegramNote: 'ማመልከቻዎ በስኬት ተልኳል።',
    telegramConnected: '✓ ቴሌግራም ተገናኝቷል',
    telegramConnectedDesc: 'የማመልከቻዎ ወቅታዊ መረጃዎች በቴሌግራም ይላካሉ።',
    viewApplicationStatus: 'የማመልከቻ ሁኔታን ተመልከት',
    doneButton: 'ተጠናቋል / ወደ ዋና ገጽ',
    copiedAppNum: 'ተቀድቷል!',
    copyAppNum: 'ቁጥሩን ቅዳ',
    backToChat: 'ወደ ቴሌግራም ተመለስ',

    // Error Handling
    submissionFailedTitle: 'ማመልከቻውን መላክ አልተሳካም',
    submissionFailedRetry: 'እባክዎ መረጃዎን ፈትሸው እንደገና ይሞክሩ።',
    duplicateErrorMsg: 'በዚህ ስልክ ቁጥር ወይም ቴሌግራም የተመዘገበ ንቁ ማመልከቻ አለ። እባክዎ የማመልከቻዎን ሁኔታ ያረጋግጡ።',
    fileTooLarge: 'የደረሰኝ ፋይል መጠን ከ15 MB በላይ ነው። እባክዎ መጠኑ አነስ ያለ ፎቶ ይምረጡ።',

    // Image Minimizer & Standardizer
    optimizingImage: 'የምስል መጠን በማመቻቸትና በማስተካከል ላይ...',
    optimizedBadge: 'መጠኑ የተመቻቸ (Standard)',
    standardSize: 'መደበኛ መጠን',
    reductionLabel: 'የቀነሰ',
    changeReceiptFile: 'የደረሰኝ ምስል ለመቀየር ይጫኑ',

    // Status
    checkingCode: 'በማረጋገጥ ላይ...',
    calculating: 'ክፍያ በመሰላት ላይ...'
  },
  om: {
    collegeName: 'KOLLEEJJI INTERNAASHINAALII OL-BRIGHT',
    motto: 'SECURE YOUR FUTURE',
    portalTitle: 'Portal Diijitaala Kaampasii',
    step1Title: '1. Filannoo Barnootaa fi Kaampasii',
    campusLabel: 'Kaampasii',
    selectCampus: 'Kaampasii Filadhu...',
    studyLevelLabel: 'Sadarkaa Barnootaa',
    selectStudyLevel: 'Sadarkaa Barnootaa Filadhu...',
    degree: 'Digrii (BSc / BA)',
    diploma: 'Diploomaa / TVET',
    shortTraining: 'Leenjii Gabaabduu',
    programLabel: 'Piroograama Barnootaa',
    selectProgram: 'Piroograama Filadhu...',
    step2Title: '2. Odeeffannoo Dhuunfaa Barataa',
    fullNameLabel: 'Maqaa Guutuu',
    fullNamePlaceholder: 'fak. Caalaa Badhaasaa Tolaa',
    phoneLabel: 'Lakk. Bilbilaa',
    phonePlaceholder: 'fak. +251 91 123 4567',
    residenceLabel: 'Teessoo Jireenyaa',
    residencePlaceholder: 'fak. Dirre Dawaa / Naqamte',

    // Grade 12
    stepGrade12Title: '3. Odeeffannoo Kutaa 12ffaa',
    grade12YearLabel: 'Bara Kutaa 12ffaa Xumuran',
    grade12YearPlaceholder: 'fak. 2016 E.C. / 2024',
    grade12StatusLabel: 'Qabxii / Sadarkaa Kutaa 12ffaa',
    grade12StatusPlaceholder: 'fak. Darbeera (Qabxii: 380)',
    grade12DocLabel: 'Waraqaa Ragaa Kutaa 12ffaa Upload Godhi',

    // Entrance Exam
    stepEntranceTitle: '4. Qabxii Qormaata Seensaa',
    entranceTakenLabel: 'Qormaata Seensaa Fudhattaniirtuu?',
    entranceTakenYes: 'EYYEE - Qormaata Seensaa Fudhadheera',
    entranceTakenNo: 'LAKKI - Hin Fudhanne',
    entranceYearLabel: 'Bara Qormaata Fudhatan',
    entranceYearPlaceholder: 'fak. 2016 E.C.',
    entranceScoreLabel: 'Qabxii Qormaata Seensaa',
    entranceScorePlaceholder: 'fak. 385',
    entranceNoUploadNotice: '📌 Qabxiin qormaata seensaa odeeffannoodhaan qofa galmaa’a.',

    step3Title: '5. Koodii Promo / Referral',
    promoLabel: 'Koodii Promo / Referral (Yoo jiraate)',
    promoPlaceholder: 'fak. OLB2026',
    applyPromo: 'Mirkaneessi',
    promoApplied: 'Koodiin Fudhatama Argateera!',
    invalidPromo: 'Koodii sirrii miti',
    continueToPayment: 'Kaffaltii Shallagiatii Itti Fufi',

    // Payment Step
    paymentTitle: '6. Cuunfaa Kaffaltii fi Nagahee Upload',
    regFeeLabel: 'Kaffaltii Galmee:',
    tuitionFeeLabel: 'Kaffaltii Barnootaa Ji\'aa:',
    baseFeeLabel: 'Ida\'ama:',
    discountLabel: 'Hir\'isni Ta\'e:',
    totalFeeLabel: 'Dimshaasha Kaffalamu (ETB):',
    uploadReceiptLabel: 'Nagahee Kaffaltii Upload Godhi',
    receiptPlaceholder: 'Suura nagahee filadhu...',
    submitRegistration: 'Iyyannoo Ergi',
    submittingRegistration: 'Iyyannoon keessan ergamaa jira...',

    // Success Step
    successTitle: 'IYYANNOON MILKAAYINAAN ERGAMEERA',
    successMsg: 'Iyyannoon keessan Kolleejjii Internaashinaalii OL-BRIGHT biratti qaqqabeera.',
    verificationNotice: 'Iyyannoon keessan milkaa\'inaan ergameera; amma adeemsa mirkaneessaa eegaa jira.',
    appNumberLabel: 'Lakkoofsa Iyyannoo',
    paymentVerificationLabel: 'Mirkaneessa Kaffaltii',
    paymentStatusPending: 'Adeemsa Irra Jira (Pending)',
    getUpdatesTelegram: 'Odeeffannoo haaromsaa karaa Telegram argadhaa',
    getUpdatesTelegramDesc: 'Odeeffannoo iyyannoo fi simannaa keessanii battalumatti hordofuuf Telegram keessan walqabsiisaa.',
    connectTelegram: 'TELEGRAM WALQABSIISI',
    continueWithoutTelegram: 'TELEGRAM MALEE ITTI FUFI',
    continueWithoutTelegramNote: 'Iyyannoon keessan milkaa\'inaan ergameera.',
    telegramConnected: '✓ Telegram Walqabateera',
    telegramConnectedDesc: 'Odeeffannoon iyyannoo keessanii karaa Telegram isiniif ergamuu danda\'a.',
    viewApplicationStatus: 'HAALA IYYANNOO ILAALI',
    doneButton: 'XUMURI / GARA FUULA DURAATTI',
    copiedAppNum: 'Waraabameera!',
    copyAppNum: 'Lakkoofsa Waraabi',
    backToChat: 'Gara Telegramitti Deebi\'i',

    // Error Handling
    submissionFailedTitle: 'Iyyannoo erguun hin danda\'amne',
    submissionFailedRetry: 'Mee odeeffannoo keessan mirkaneessatii irra deebi\'aa yaalaa.',
    duplicateErrorMsg: 'Lakkoofsa bilbilaa kanaan duraan iyyannoon galmaa\'e jira. Mee haala iyyannoo keessanii ilaalaa.',
    fileTooLarge: 'Hangi faayila nagahee 15 MB ol ta\'eera. Mee suura xiqqaa filadhaa.',

    // Image Minimizer & Standardizer
    optimizingImage: 'Hanga suuraa idileessaa fi fooyyessaa jira...',
    optimizedBadge: 'Hanga Idilee & Fooyya\'e',
    standardSize: 'Hanga Idilee',
    reductionLabel: 'hir\'ate',
    changeReceiptFile: 'Suuraa nagahee jijjiiruuf tuqaa',

    // Status
    checkingCode: 'Mirkanaa\'aa jira...',
    calculating: 'Shallagamaa jira...'
  }
};

interface TelegramRegistrationAppProps {
  onBack?: () => void;
  onNavigateLookup?: (appNum: string, phone?: string) => void;
  mode?: 'web' | 'telegram';
}

export const TelegramRegistrationApp: React.FC<TelegramRegistrationAppProps> = ({ onBack, onNavigateLookup, mode = 'telegram' }) => {
  const isWebMode = mode === 'web';

  const [lang, setLangState] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('olbright_public_language');
      if (saved === 'en' || saved === 'am' || saved === 'om') return saved;
    }
    return 'en';
  });

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('olbright_public_language', newLang);
    }
  };

  const t = TRANSLATIONS[lang];

  const [activeTab, setActiveTab] = useState<ActiveTab>(isWebMode ? 'APPLY' : 'DASHBOARD');
  const [tgId, setTgId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [step, setStep] = useState<'FORM' | 'PAYMENT' | 'REVIEW'>('FORM');

  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [entrances, setEntrances] = useState<Entrance[]>([]);
  const [settings, setSettings] = useState<any | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    campusId: '',
    entranceId: '',
    studyLevel: '',
    programId: '',
    fullName: '',
    phone: '',
    residence: '',
    referralCode: '',
    grade12CompletionYear: '',
    grade12ResultStatus: '',
    entranceExamTaken: 'NO' as 'YES' | 'NO',
    entranceExamYear: '',
    entranceExamScore: ''
  });

  // Draft persistence (olbright_registration_draft)
  const DRAFT_KEY = 'olbright_registration_draft';

  useEffect(() => {
    try {
      const savedDraft = localStorage.getItem(DRAFT_KEY);
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft);
        if (parsed && typeof parsed === 'object') {
          setFormData(prev => ({
            ...prev,
            ...parsed
          }));
        }
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      if (formData.fullName || formData.phone || formData.campusId || formData.programId) {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(formData));
      }
    } catch {
      // ignore
    }
  }, [formData]);
  const [grade12DocFile, setGrade12DocFile] = useState<File | null>(null);
  const [optimizingGrade12, setOptimizingGrade12] = useState(false);
  const [grade12DocMeta, setGrade12DocMeta] = useState<OptimizedImageResult | null>(null);

  // Dynamic calculation states
  const [calculating, setCalculating] = useState(false);
  const [feeDetails, setFeeDetails] = useState<FeeCalculation | null>(null);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [optimizingReceipt, setOptimizingReceipt] = useState(false);
  const [receiptMeta, setReceiptMeta] = useState<OptimizedImageResult | null>(null);
  const [promoMessage, setPromoMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Auto image minimizer / standardizer handlers
  const handleReceiptFileChange = async (file: File | null) => {
    if (!file) {
      setReceiptFile(null);
      setReceiptMeta(null);
      return;
    }
    setOptimizingReceipt(true);
    try {
      const result = await optimizeImageFile(file, { maxDimension: 1920, quality: 0.82 });
      setReceiptFile(result.file);
      setReceiptMeta(result);
    } catch (err) {
      console.warn('Receipt image optimization fallback:', err);
      setReceiptFile(file);
    } finally {
      setOptimizingReceipt(false);
    }
  };

  const handleGrade12DocChange = async (file: File | null) => {
    if (!file) {
      setGrade12DocFile(null);
      setGrade12DocMeta(null);
      return;
    }
    setOptimizingGrade12(true);
    try {
      const result = await optimizeImageFile(file, { maxDimension: 1920, quality: 0.82 });
      setGrade12DocFile(result.file);
      setGrade12DocMeta(result);
    } catch (err) {
      console.warn('Grade 12 doc image optimization fallback:', err);
      setGrade12DocFile(file);
    } finally {
      setOptimizingGrade12(false);
    }
  };

  // AI Assistant embedded states
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'assistant',
      text: 'Akkaam! Welcome to OL-BRIGHT International College AI Assistant. 🎓\nAsk me anything about degree programs, TVET courses, tuition fees, entrance exams, or campus locations in Dire Dawa & Nekemte!',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Parse tg_id from URL
    const params = new URLSearchParams(window.location.search);
    const id = params.get('tg_id');
    setTgId(id);

    // Fetch initial data
    const fetchData = async () => {
      try {
        const [data, settingsData] = await Promise.all([
          safeFetchJson('/api/public-data').catch(() => ({})),
          safeFetchJson('/api/public/settings').catch(() => null)
        ]);
        setCampuses(data.campuses || []);
        setPrograms(data.programs || []);
        setEntrances(data.entrances || []);
        if (settingsData) setSettings(settingsData);
      } catch (err) {
        console.error('Failed to fetch public data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (activeTab === 'AI_SUITE') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, activeTab]);

  const availableEntrances = entrances.filter(e => e.status === 'OPEN');

  useEffect(() => {
    if (formData.campusId && !formData.entranceId) {
      if (availableEntrances.length > 0) {
        setFormData(prev => ({ ...prev, entranceId: availableEntrances[0].id }));
      }
    }
  }, [formData.campusId, availableEntrances]);

  const availablePrograms = programs.filter(p => 
    p.active && 
    (formData.campusId ? p.campusIds.includes(formData.campusId) : true) &&
    (formData.studyLevel ? p.studyLevel === formData.studyLevel : true)
  );

  // Send query to AI Assistant endpoint
  const handleSendAiQuery = async (queryText?: string) => {
    const text = queryText || aiInput;
    if (!text.trim() || aiLoading) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      sender: 'user',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    if (!queryText) setAiInput('');
    setAiLoading(true);

    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userQuery: text,
          language: lang,
          sessionContext: { currentLanguage: lang }
        })
      });

      const data = await res.json();
      const botMsg: ChatMessage = {
        id: `a_${Date.now()}`,
        sender: 'assistant',
        text: data.answer || 'I am unable to answer right now. Please try again.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, botMsg]);
    } catch (err) {
      setChatMessages(prev => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          sender: 'assistant',
          text: '⚠️ Unable to connect to OL-BRIGHT AI service. Please check network connection.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  // Fetch / Calculate Total Fee from database backend API
  const handleCalculateFee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.campusId || !formData.programId || !formData.fullName || !formData.phone || !formData.residence) {
      alert('Please fill in all required fields.');
      return;
    }

    setCalculating(true);
    setPromoMessage(null);

    try {
      // 1. Run AI Smart Registration Validation
      const valRes = await fetch('/api/ai/validate-registration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName,
          phone: formData.phone,
          campusId: formData.campusId,
          programId: formData.programId,
          studyLevel: formData.studyLevel
        })
      });
      const valData = await valRes.json();
      if (valData && !valData.valid && valData.errors && valData.errors.length > 0) {
        alert('Validation Alert:\n' + valData.errors.join('\n'));
        setCalculating(false);
        return;
      }

      const result = await safeFetchJson('/api/bot/calculate-fee', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          programId: formData.programId,
          campusId: formData.campusId,
          studyLevel: formData.studyLevel,
          referralCode: formData.referralCode.trim()
        })
      });

      setFeeDetails({
        registrationFee: result.registrationFee || 0,
        tuitionFee: result.tuitionFee || 0,
        baseFee: result.baseFee || 0,
        discount: result.discount || 0,
        totalFee: result.totalFee || 0,
        currency: result.currency || 'ETB'
      });

      if (formData.referralCode && formData.referralCode.trim()) {
        if (result.valid || result.discount > 0) {
          setPromoMessage({ type: 'success', text: result.message || t.promoApplied });
        } else {
          setPromoMessage({ type: 'error', text: result.message || t.invalidPromo });
        }
      } else {
        setPromoMessage(null);
      }

      setStep('PAYMENT');
    } catch (err: any) {
      console.warn('Backend calculation endpoint fallback', err);
      const selectedProg = programs.find(p => p.id === formData.programId);
      const regFee = selectedProg?.registrationFee || 300;
      const tuitFee = selectedProg?.tuitionFee || 1200;
      const base = regFee + tuitFee;
      setFeeDetails({
        registrationFee: regFee,
        tuitionFee: tuitFee,
        baseFee: base,
        discount: 0,
        totalFee: base,
        currency: 'ETB'
      });
      setPromoMessage({ type: 'error', text: 'Unable to calculate fee at this moment.' });
      setStep('PAYMENT');
    } finally {
      setCalculating(false);
    }
  };

  const [successData, setSuccessData] = useState<{ applicationNumber: string; linkingToken?: string; paymentStatus?: string } | null>(null);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [telegramChoice, setTelegramChoice] = useState<'NONE' | 'SKIPPED' | 'CONNECTED'>('NONE');
  const [copied, setCopied] = useState(false);

  const handleCopyAppNum = () => {
    if (successData?.applicationNumber) {
      navigator.clipboard.writeText(successData.applicationNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleViewStatus = () => {
    if (onNavigateLookup && successData?.applicationNumber) {
      onNavigateLookup(successData.applicationNumber, formData.phone);
    } else {
      const appQuery = successData?.applicationNumber ? encodeURIComponent(successData.applicationNumber) : '';
      const phoneQuery = formData.phone ? encodeURIComponent(formData.phone) : '';
      window.history.pushState({}, '', `/student-lookup?app=${appQuery}&phone=${phoneQuery}`);
      window.dispatchEvent(new Event('popstate'));
    }
  };

  // Submit complete registration along with uploaded payment receipt
  const handleSubmitFinal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (!receiptFile) {
      setSubmissionError(lang === 'am' 
        ? 'እባክዎ ማመልከቻዎን ከመላክዎ በፊት የክፍያ ደረሰኝ ይምረጡና ይስቀሉ።' 
        : lang === 'om' 
        ? 'Mee iyyannoo erguun dura nagahee kaffaltii upload godhaa.' 
        : 'Please select and upload your payment receipt before submitting.');
      return;
    }

    setSubmitting(true);
    setSubmissionError(null);

    try {
      const payload = new FormData();
      payload.append('telegramUserId', tgId || 'webapp_guest');
      const initData = (window as any).Telegram?.WebApp?.initData;
      if (initData) {
        payload.append('initData', initData);
      }
      payload.append('campusId', formData.campusId);
      payload.append('entranceId', formData.entranceId);
      payload.append('studyLevel', formData.studyLevel);
      payload.append('programId', formData.programId);
      payload.append('fullName', formData.fullName);
      payload.append('phone', formData.phone);
      payload.append('residence', formData.residence);
      payload.append('referralCode', formData.referralCode);
      payload.append('grade12CompletionYear', formData.grade12CompletionYear);
      payload.append('grade12ResultStatus', formData.grade12ResultStatus);
      payload.append('entranceExamTaken', formData.entranceExamTaken);
      payload.append('entranceExamYear', formData.entranceExamYear);
      payload.append('entranceExamScore', String(formData.entranceExamScore));
      payload.append('totalBirr', String(feeDetails?.totalFee || 0));
      payload.append('receipt', receiptFile);
      if (grade12DocFile) {
        payload.append('grade12Document', grade12DocFile);
      }

      const res = await fetch('/api/bot/register-webapp', {
        method: 'POST',
        body: payload
      });

      let resJson: any = null;
      try {
        const text = await res.text();
        try {
          resJson = JSON.parse(text);
        } catch {
          resJson = { error: text?.slice(0, 200) || `Server returned error (${res.status} ${res.statusText})` };
        }
      } catch {
        resJson = { error: 'Network request failed. Please check your connection and try again.' };
      }

      if (!res.ok || !resJson || !resJson.success) {
        const rawErr = (resJson?.error || resJson?.message || '').toString();
        if (rawErr.toLowerCase().includes('duplicate') || rawErr.toLowerCase().includes('already registered') || rawErr.toLowerCase().includes('already exists')) {
          throw new Error(t.duplicateErrorMsg);
        } else if (rawErr.toLowerCase().includes('file size') || rawErr.toLowerCase().includes('too large') || res.status === 413) {
          throw new Error(t.fileTooLarge);
        } else if (rawErr) {
          throw new Error(rawErr);
        } else {
          throw new Error(t.submissionFailedRetry);
        }
      }

      setSuccessData({
        applicationNumber: resJson.student?.applicationNumber || resJson.applicationNumber || 'APP-2026-XXXX',
        linkingToken: resJson.linkingToken,
        paymentStatus: resJson.student?.paymentStatus || 'PENDING'
      });
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {}
      setSuccess(true);
    } catch (err: any) {
      setSubmissionError(err.message || t.submissionFailedRetry);
    } finally {
      setSubmitting(false);
    }
  };

  const closeWebApp = () => {
    if ((window as any).Telegram?.WebApp) {
      (window as any).Telegram.WebApp.close();
    } else if (onBack) {
      onBack();
    } else {
      window.history.pushState({}, '', '/');
      window.dispatchEvent(new Event('popstate'));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#002244] flex flex-col items-center justify-center p-6 space-y-4 font-sans">
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xl animate-pulse flex items-center justify-center">
          <CollegeLogo size="md" showText={false} />
        </div>
        <div className="text-center space-y-1">
          <p className="text-sm font-black tracking-wider uppercase text-[#002244]">OL-BRIGHT International College</p>
          <p className="text-xs text-slate-600">Loading Digital Campus Portal...</p>
        </div>
        <Loader2 className="w-6 h-6 text-[#C59B27] animate-spin" />
      </div>
    );
  }

  if (success && successData) {
    const isRealTelegram = Boolean(tgId && tgId !== 'webapp_guest' && !tgId.startsWith('sim_'));
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#002244] flex flex-col items-center justify-center p-4 sm:p-6 font-sans">
        <div className="w-full max-w-md sm:max-w-lg bg-white rounded-3xl border border-slate-200/80 shadow-2xl p-6 sm:p-8 space-y-6 text-center animate-in fade-in zoom-in-95 duration-200">
          {/* Checkmark icon & Success Header */}
          <div className="flex flex-col items-center space-y-3">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-emerald-50 border border-emerald-200 rounded-full flex items-center justify-center text-emerald-600 shadow-inner">
              <CheckCircle2 className="w-10 h-10 sm:w-12 sm:h-12" />
            </div>
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#002244] uppercase">
                {t.successTitle}
              </h2>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed max-w-md mx-auto">
                {t.successMsg}
              </p>
            </div>
          </div>

          {/* Application Number Box */}
          <div className="bg-[#002244] text-white p-5 rounded-2xl border border-slate-800 shadow-md space-y-2">
            <span className="text-[11px] font-bold text-[#C59B27] uppercase tracking-widest block">
              {t.appNumberLabel}
            </span>
            <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap">
              <span className="text-2xl sm:text-3xl font-mono text-white font-extrabold tracking-wider select-all">
                {successData.applicationNumber}
              </span>
              <button
                type="button"
                onClick={handleCopyAppNum}
                className="p-2 bg-white/10 hover:bg-white/20 active:scale-95 text-white rounded-lg transition-all text-xs flex items-center gap-1 border border-white/10"
                title={t.copyAppNum}
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-[#C59B27]" />}
                <span className="text-[10px] font-semibold">{copied ? t.copiedAppNum : t.copyAppNum}</span>
              </button>
            </div>
          </div>

          {/* Payment Status & Verification Note */}
          <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 text-left space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                {t.paymentVerificationLabel}:
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-amber-200 text-amber-900 border border-amber-300">
                {t.paymentStatusPending}
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed">
              {t.verificationNotice}
            </p>
          </div>

          {/* Telegram Connection Option */}
          {isRealTelegram ? (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-semibold text-center space-y-1">
              <div className="font-bold flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{t.telegramConnected}</span>
              </div>
              <p className="text-[11px] text-emerald-700">{t.telegramConnectedDesc}</p>
            </div>
          ) : (
            <div className="space-y-3 text-left">
              {telegramChoice === 'NONE' && successData.linkingToken && (
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-[#002244] flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#C59B27]" />
                      {t.getUpdatesTelegram}
                    </p>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      {t.getUpdatesTelegramDesc}
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <a
                      href={`https://t.me/OlBrightBot?start=${successData.linkingToken}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setTelegramChoice('CONNECTED')}
                      className="flex-1 bg-[#0088cc] hover:bg-[#0077b3] text-white font-extrabold py-2.5 px-4 rounded-xl text-xs transition-all shadow flex items-center justify-center gap-2 text-center"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{t.connectTelegram}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setTelegramChoice('SKIPPED')}
                      className="bg-white hover:bg-slate-100 text-slate-700 font-bold py-2.5 px-4 rounded-xl text-xs border border-slate-200 transition-all text-center"
                    >
                      {t.continueWithoutTelegram}
                    </button>
                  </div>
                </div>
              )}

              {telegramChoice === 'SKIPPED' && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-xs font-medium text-center">
                  {t.continueWithoutTelegramNote}
                </div>
              )}

              {telegramChoice === 'CONNECTED' && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-semibold text-center space-y-1">
                  <div className="font-bold flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>{t.telegramConnected}</span>
                  </div>
                  <p className="text-[11px] text-emerald-700">{t.telegramConnectedDesc}</p>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons: View Application Status & Return Home */}
          <div className="flex flex-col gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={handleViewStatus}
              className="w-full bg-[#002244] hover:bg-[#00172e] text-white font-extrabold py-3.5 px-6 rounded-2xl transition-all shadow-md flex items-center justify-center gap-2 text-xs uppercase tracking-wider"
            >
              <Search className="w-4 h-4 text-[#C59B27]" />
              <span>{t.viewApplicationStatus}</span>
            </button>
            <button
              type="button"
              onClick={closeWebApp}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-6 rounded-2xl transition-all text-xs"
            >
              {isRealTelegram ? t.backToChat : t.doneButton}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 pb-16 font-sans">
      {onBack && (
        <div className="bg-[#002244] border-b border-[#C59B27]/40 px-4 py-2 text-center text-xs font-bold text-white flex items-center justify-between">
          <button 
            onClick={onBack}
            className="rounded-lg bg-[#C59B27] px-3 py-1 text-[11px] font-extrabold text-[#002244] hover:bg-yellow-400 transition-colors"
          >
            ← Back to Main Website
          </button>
          <span className="text-[#C59B27] text-[11px]">OL-BRIGHT Application Portal</span>
        </div>
      )}
      <div className={`${isWebMode ? 'max-w-4xl py-6 px-4 sm:px-6' : 'max-w-md border-x border-slate-200'} mx-auto min-h-screen flex flex-col bg-white shadow-xl`}>
        
        {/* University Header Banner */}
        <div className="bg-[#002244] border-b border-slate-200 p-4 space-y-3 sticky top-0 z-30 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <CollegeLogo size="sm" showText={false} />
              <div>
                <h1 className="text-xs sm:text-sm font-black tracking-widest text-white uppercase">{t.collegeName}</h1>
                <p className="text-[10px] font-extrabold tracking-wider text-[#C59B27] uppercase">"{t.motto}"</p>
              </div>
            </div>

            {/* Language Pill Switcher */}
            <div className="flex items-center space-x-0.5 bg-white/10 border border-white/20 p-0.5 rounded-lg text-[10px] font-bold">
              {(['en', 'am', 'om'] as Language[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  className={`px-2 py-0.5 rounded transition-all ${
                    lang === l 
                      ? 'bg-[#C59B27] text-[#002244] font-extrabold shadow' 
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Stepper for Web Mode / Navigation Bar Tabs for Telegram Mode */}
          {isWebMode ? (
            <div className="grid grid-cols-3 gap-2 pt-2 text-center text-xs font-bold border-t border-white/10">
              <div className={`py-2 px-1 rounded-xl border transition-all flex items-center justify-center gap-1.5 ${
                step === 'FORM'
                  ? 'bg-[#C59B27] text-[#002244] border-[#C59B27] font-black shadow-md'
                  : 'text-slate-300 border-white/10 bg-white/5'
              }`}>
                <span className="w-4 h-4 rounded-full bg-black/20 text-white flex items-center justify-center text-[9px] shrink-0">1</span>
                <span className="truncate text-[11px]">1. Form</span>
              </div>
              <div className={`py-2 px-1 rounded-xl border transition-all flex items-center justify-center gap-1.5 ${
                step === 'PAYMENT'
                  ? 'bg-[#C59B27] text-[#002244] border-[#C59B27] font-black shadow-md'
                  : 'text-slate-300 border-white/10 bg-white/5'
              }`}>
                <span className="w-4 h-4 rounded-full bg-black/20 text-white flex items-center justify-center text-[9px] shrink-0">2</span>
                <span className="truncate text-[11px]">2. Receipt</span>
              </div>
              <div className={`py-2 px-1 rounded-xl border transition-all flex items-center justify-center gap-1.5 ${
                step === 'REVIEW'
                  ? 'bg-[#C59B27] text-[#002244] border-[#C59B27] font-black shadow-md'
                  : 'text-slate-300 border-white/10 bg-white/5'
              }`}>
                <span className="w-4 h-4 rounded-full bg-black/20 text-white flex items-center justify-center text-[9px] shrink-0">3</span>
                <span className="truncate text-[11px]">3. Review</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center space-x-1 overflow-x-auto pt-1 text-[11px] font-bold scrollbar-none border-t border-white/10">
              <button
                onClick={() => setActiveTab('DASHBOARD')}
                className={`px-3 py-1.5 rounded-xl shrink-0 transition-all flex items-center space-x-1.5 ${
                  activeTab === 'DASHBOARD'
                    ? 'bg-[#C59B27] text-[#002244] shadow-md font-extrabold'
                    : 'text-slate-300 hover:text-white bg-white/5 border border-white/10'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Portal</span>
              </button>

              <button
                onClick={() => setActiveTab('APPLY')}
                className={`px-3 py-1.5 rounded-xl shrink-0 transition-all flex items-center space-x-1.5 ${
                  activeTab === 'APPLY'
                    ? 'bg-[#C59B27] text-[#002244] shadow-md font-extrabold'
                    : 'text-slate-300 hover:text-white bg-white/5 border border-white/10'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Apply</span>
              </button>

              <button
                onClick={() => setActiveTab('AI_SUITE')}
                className={`px-3 py-1.5 rounded-xl shrink-0 transition-all flex items-center space-x-1.5 ${
                  activeTab === 'AI_SUITE'
                    ? 'bg-[#C59B27] text-[#002244] shadow-md font-extrabold'
                    : 'text-slate-300 hover:text-white bg-white/5 border border-white/10'
                }`}
              >
                <Bot className="w-3.5 h-3.5" />
                <span>AI Assistant</span>
              </button>

              <button
                onClick={() => setActiveTab('CAMPUSES')}
                className={`px-3 py-1.5 rounded-xl shrink-0 transition-all flex items-center space-x-1.5 ${
                  activeTab === 'CAMPUSES'
                    ? 'bg-[#C59B27] text-[#002244] shadow-md font-extrabold'
                    : 'text-slate-300 hover:text-white bg-white/5 border border-white/10'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Campuses</span>
              </button>
            </div>
          )}
        </div>

        {/* Live Official College Announcement Banner */}
        {settings?.announcement && (settings.announcement[lang] || settings.announcement.en) && (
          <div className="bg-gradient-to-r from-amber-500/20 via-orange-500/10 to-amber-500/20 border-b border-amber-500/30 px-4 py-2.5 text-xs flex items-center justify-between text-amber-200 shrink-0">
            <div className="flex items-center space-x-2.5">
              <Megaphone className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
              <p className="font-bold leading-snug text-[11px] sm:text-xs">
                {settings.announcement[lang] || settings.announcement.en}
              </p>
            </div>
            <span className="text-[9px] font-mono uppercase bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded border border-amber-500/40 shrink-0">
              Notice
            </span>
          </div>
        )}

        {/* TAB 1: STUDENT DASHBOARD */}
        {activeTab === 'DASHBOARD' && (
          <div className="p-4 space-y-4 flex-1 animate-in fade-in duration-200">
            {/* Student ID Badge Mockup */}
            <div className="bg-gradient-to-br from-[#002244] via-[#0b3c6f] to-[#002244] border border-[#C59B27]/40 rounded-2xl p-4 shadow-xl space-y-3 relative overflow-hidden text-white">
              <div className="absolute top-0 right-0 transform translate-x-3 -translate-y-3 w-24 h-24 bg-[#C59B27]/10 rounded-full blur-xl pointer-events-none"></div>
              
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <div className="flex items-center space-x-2">
                  <GraduationCap className="w-5 h-5 text-[#C59B27]" />
                  <span className="text-[10px] font-black uppercase text-[#C59B27] tracking-wider">OFFICIAL STUDENT ID</span>
                </div>
                <span className="px-2 py-0.5 bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[9px] font-black uppercase rounded-full">
                  ACTIVE STUDENT
                </span>
              </div>

              <div className="flex items-center space-x-3.5 pt-1">
                <div className="w-14 h-14 bg-white/10 border-2 border-[#C59B27]/50 rounded-xl flex items-center justify-center text-[#C59B27] shadow-md">
                  <User className="w-8 h-8" />
                </div>
                <div className="space-y-0.5 flex-1 min-w-0">
                  <h3 className="font-bold text-white text-sm truncate">Student Digital Card</h3>
                  <p className="text-[11px] text-[#C59B27] font-medium">Official OL-BRIGHT WebApp</p>
                  <p className="text-[11px] text-emerald-300 font-semibold">Dire Dawa &amp; Nekemte Campuses</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 text-[11px] border-t border-white/10 text-slate-200">
                <div>
                  <span className="text-slate-400 text-[10px] block">DEPARTMENT:</span>
                  <span className="font-bold text-white">Nursing / Health Sciences</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block">ACADEMIC STATUS:</span>
                  <span className="font-bold text-emerald-300">Regular • Enrolled</span>
                </div>
              </div>
            </div>

            {/* Quick Action Cards */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => setActiveTab('APPLY')}
                className="p-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#002244] rounded-xl text-left transition-all space-y-1 shadow-sm"
              >
                <div className="p-2 bg-[#002244]/10 text-[#002244] rounded-lg w-fit">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-[#002244] text-xs">Apply for Program</h4>
                <p className="text-[10px] text-slate-600">Degree, TVET & Short courses</p>
              </button>

              <button
                onClick={() => setActiveTab('AI_SUITE')}
                className="p-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#002244] rounded-xl text-left transition-all space-y-1 shadow-sm"
              >
                <div className="p-2 bg-[#C59B27]/20 text-[#002244] rounded-lg w-fit">
                  <Bot className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-[#002244] text-xs">OL-BRIGHT AI</h4>
                <p className="text-[10px] text-slate-600">Instant AI search & advisor</p>
              </button>

              <button
                onClick={() => setActiveTab('CAMPUSES')}
                className="p-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#002244] rounded-xl text-left transition-all space-y-1 shadow-sm"
              >
                <div className="p-2 bg-[#002244]/10 text-[#002244] rounded-lg w-fit">
                  <Building2 className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-[#002244] text-xs">Our Campuses</h4>
                <p className="text-[10px] text-slate-600">Dire Dawa & Nekemte</p>
              </button>

              <button
                onClick={() => setActiveTab('APPLY')}
                className="p-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#002244] rounded-xl text-left transition-all space-y-1 shadow-sm"
              >
                <div className="p-2 bg-[#C59B27]/20 text-[#002244] rounded-lg w-fit">
                  <CreditCard className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-[#002244] text-xs">Tuition & Fees</h4>
                <p className="text-[10px] text-slate-600">Fee schedule & payment</p>
              </button>
            </div>

            {/* Academic Overview Summary */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 shadow-sm">
              <h3 className="font-bold text-xs uppercase text-[#002244] tracking-wider flex items-center justify-between">
                <span>Academic Overview</span>
                <span className="text-emerald-700 text-[10px] font-bold">Semester I (2026)</span>
              </h3>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center p-2 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-600">Attendance Rate</span>
                  <span className="font-bold text-emerald-700">96.4% Verified</span>
                </div>
                <div className="flex justify-between items-center p-2 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-600">Cumulative GPA (SIS)</span>
                  <span className="font-bold text-[#002244]">3.82 / 4.00</span>
                </div>
                <div className="flex justify-between items-center p-2 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-600">LMS Course Materials</span>
                  <span className="font-bold text-[#002244]">12 Modules Completed</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ADMISSION FORM */}
        {activeTab === 'APPLY' && (
          <div className="p-4 flex-1 animate-in fade-in duration-200">
            {step === 'FORM' ? (
              <form onSubmit={handleCalculateFee} className="space-y-4">
                {/* 1. Academics Section */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-sm">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#002244] flex items-center space-x-1.5 border-b border-slate-100 pb-2">
                    <GraduationCap className="w-4 h-4 text-[#C59B27]" />
                    <span>{t.step1Title}</span>
                  </h2>
                  
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">{t.campusLabel}</label>
                    <select 
                      required
                      value={formData.campusId}
                      onChange={e => setFormData({...formData, campusId: e.target.value, programId: ''})}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-900 focus:border-[#002244] outline-none transition-all font-medium"
                    >
                      <option value="">{t.selectCampus}</option>
                      {campuses.map(c => (
                        <option key={c.id} value={c.id}>{renderText(c.name, c.id)}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">{t.studyLevelLabel}</label>
                    <select 
                      required
                      value={formData.studyLevel}
                      onChange={e => setFormData({...formData, studyLevel: e.target.value, programId: ''})}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-900 focus:border-[#002244] outline-none transition-all font-medium"
                    >
                      <option value="">{t.selectStudyLevel}</option>
                      <option value="DEGREE">{t.degree}</option>
                      <option value="DIPLOMA">{t.diploma}</option>
                      <option value="SHORT_TRAINING">{t.shortTraining}</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">{t.programLabel}</label>
                    <select 
                      required
                      value={formData.programId}
                      onChange={e => setFormData({...formData, programId: e.target.value})}
                      disabled={!formData.studyLevel || !formData.campusId}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-900 focus:border-[#002244] outline-none transition-all font-medium disabled:opacity-50"
                    >
                      <option value="">{t.selectProgram}</option>
                      {availablePrograms.map(p => (
                        <option key={p.id} value={p.id}>
                          {renderText(p.name, p.id)} ({p.tuitionFee} ETB/mo)
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 2. Personal Section */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-sm">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#002244] flex items-center space-x-1.5 border-b border-slate-100 pb-2">
                    <User className="w-4 h-4 text-[#C59B27]" />
                    <span>{t.step2Title}</span>
                  </h2>
                  
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">{t.fullNameLabel}</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input 
                        type="text" 
                        required
                        value={formData.fullName}
                        onChange={e => setFormData({...formData, fullName: e.target.value})}
                        placeholder={t.fullNamePlaceholder}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 pl-10 text-xs text-slate-900 focus:border-[#002244] outline-none transition-all font-medium"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">{t.phoneLabel}</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input 
                        type="tel" 
                        required
                        value={formData.phone}
                        onChange={e => setFormData({...formData, phone: e.target.value})}
                        placeholder={t.phonePlaceholder}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 pl-10 text-xs text-slate-900 focus:border-[#002244] outline-none transition-all font-medium"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">{t.residenceLabel}</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input 
                        type="text" 
                        required
                        value={formData.residence}
                        onChange={e => setFormData({...formData, residence: e.target.value})}
                        placeholder={t.residencePlaceholder}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 pl-10 text-xs text-slate-900 focus:border-[#002244] outline-none transition-all font-medium"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Grade 12 Section */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-sm">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#002244] flex items-center space-x-1.5 border-b border-slate-100 pb-2">
                    <BookOpen className="w-4 h-4 text-[#C59B27]" />
                    <span>{t.stepGrade12Title}</span>
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700">{t.grade12YearLabel} *</label>
                      <input 
                        type="text" 
                        required
                        value={formData.grade12CompletionYear}
                        onChange={e => setFormData({...formData, grade12CompletionYear: e.target.value})}
                        placeholder={t.grade12YearPlaceholder}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-900 focus:border-[#002244] outline-none font-medium"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700">{t.grade12StatusLabel} *</label>
                      <input 
                        type="text" 
                        required
                        value={formData.grade12ResultStatus}
                        onChange={e => setFormData({...formData, grade12ResultStatus: e.target.value})}
                        placeholder={t.grade12StatusPlaceholder}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-900 focus:border-[#002244] outline-none font-medium"
                      />
                    </div>
                  </div>

                  <div className="space-y-2 pt-1">
                    <label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
                      <span>{t.grade12DocLabel}</span>
                      <span className="text-[10px] text-slate-400 font-normal">(Auto Standardizer & Minimizer Active)</span>
                    </label>

                    {optimizingGrade12 ? (
                      <div className="flex items-center space-x-2 p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-xs text-[#002244] animate-pulse">
                        <Loader2 className="w-4 h-4 text-[#C59B27] animate-spin shrink-0" />
                        <span className="font-semibold">{t.optimizingImage}</span>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <div className="relative flex items-center">
                          <input 
                            type="file" 
                            accept="image/*,.pdf"
                            onChange={e => handleGrade12DocChange(e.target.files?.[0] || null)}
                            className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-700 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#002244] file:text-white hover:file:bg-[#003366] transition-all cursor-pointer"
                          />
                        </div>
                        {grade12DocFile && grade12DocMeta && (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-800 animate-in fade-in">
                            {grade12DocMeta.isOptimized ? (
                              <>
                                <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                                <span>{formatFileSize(grade12DocMeta.originalSize)} → <strong className="text-emerald-700 font-bold">{formatFileSize(grade12DocMeta.optimizedSize)}</strong> ({grade12DocMeta.reductionPercentage}% {t.reductionLabel})</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                <span>{formatFileSize(grade12DocFile.size)} ({t.standardSize})</span>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* 4. Entrance Exam Section (Data Only - NO File Upload) */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-sm border-l-4 border-l-[#C59B27]">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#002244] flex items-center space-x-1.5 border-b border-slate-100 pb-2">
                    <Award className="w-4 h-4 text-[#C59B27]" />
                    <span>{t.stepEntranceTitle}</span>
                  </h2>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-700 block">{t.entranceTakenLabel} *</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setFormData({...formData, entranceExamTaken: 'YES'})}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                          formData.entranceExamTaken === 'YES'
                            ? 'bg-[#002244] text-white border-[#002244] shadow-sm'
                            : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        <Check className={`w-3.5 h-3.5 ${formData.entranceExamTaken === 'YES' ? 'opacity-100' : 'opacity-0'}`} />
                        <span>{t.entranceTakenYes}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setFormData({...formData, entranceExamTaken: 'NO', entranceExamYear: '', entranceExamScore: ''})}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                          formData.entranceExamTaken === 'NO'
                            ? 'bg-slate-700 text-white border-slate-700 shadow-sm'
                            : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        <XCircle className={`w-3.5 h-3.5 ${formData.entranceExamTaken === 'NO' ? 'opacity-100' : 'opacity-0'}`} />
                        <span>{t.entranceTakenNo}</span>
                      </button>
                    </div>
                  </div>

                  {formData.entranceExamTaken === 'YES' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 animate-in fade-in duration-150">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700">{t.entranceYearLabel} *</label>
                        <input 
                          type="text" 
                          required={formData.entranceExamTaken === 'YES'}
                          value={formData.entranceExamYear}
                          onChange={e => setFormData({...formData, entranceExamYear: e.target.value})}
                          placeholder={t.entranceYearPlaceholder}
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-900 focus:border-[#002244] outline-none font-medium"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700">{t.entranceScoreLabel} *</label>
                        <input 
                          type="number"
                          step="any" 
                          required={formData.entranceExamTaken === 'YES'}
                          value={formData.entranceExamScore}
                          onChange={e => setFormData({...formData, entranceExamScore: e.target.value})}
                          placeholder={t.entranceScorePlaceholder}
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-900 focus:border-[#002244] outline-none font-medium font-mono"
                        />
                      </div>
                    </div>
                  )}

                  {/* Strict No File Upload Notice for Entrance Exam */}
                  <div className="bg-amber-50 rounded-xl p-2.5 border border-amber-200/70 text-[11px] text-amber-900 font-medium">
                    {t.entranceNoUploadNotice}
                  </div>
                </div>

                {/* 5. Promo Code */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-sm">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#002244] flex items-center space-x-1.5 border-b border-slate-100 pb-2">
                    <Tag className="w-4 h-4 text-[#C59B27]" />
                    <span>{t.step3Title}</span>
                  </h2>
                  
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">{t.promoLabel}</label>
                    <div className="relative">
                      <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input 
                        type="text" 
                        value={formData.referralCode}
                        onChange={e => setFormData({...formData, referralCode: e.target.value})}
                        placeholder={t.promoPlaceholder}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 pl-10 text-xs text-slate-900 focus:border-[#002244] outline-none transition-all uppercase font-medium"
                      />
                    </div>
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={
                    calculating || 
                    !formData.campusId || 
                    !formData.programId || 
                    !formData.fullName || 
                    !formData.phone || 
                    !formData.residence ||
                    !formData.grade12CompletionYear ||
                    !formData.grade12ResultStatus ||
                    (formData.entranceExamTaken === 'YES' && (!formData.entranceExamYear || !formData.entranceExamScore))
                  }
                  className="w-full bg-[#C59B27] hover:bg-[#b08820] disabled:opacity-50 text-[#002244] font-extrabold py-3.5 px-6 rounded-2xl flex items-center justify-center space-x-2 transition-all mt-4 shadow-md border border-yellow-500/30 text-xs"
                >
                  {calculating ? (
                    <div className="flex items-center space-x-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{t.calculating}</span>
                    </div>
                  ) : (
                    <>
                      <span>{t.continueToPayment}</span>
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            ) : step === 'PAYMENT' ? (
              /* Payment Step */
              <form onSubmit={e => { e.preventDefault(); if (receiptFile) setStep('REVIEW'); }} className="space-y-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[#002244]">{t.paymentTitle}</h2>
                    <button 
                      type="button" 
                      onClick={() => setStep('FORM')}
                      className="text-xs text-[#002244] hover:underline font-bold"
                    >
                      Edit Form
                    </button>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2.5">
                    <div className="flex justify-between items-center text-xs text-slate-600 font-medium">
                      <span>{t.regFeeLabel}</span>
                      <span className="font-bold text-slate-900">{feeDetails?.registrationFee.toLocaleString()} ETB</span>
                    </div>

                    <div className="flex justify-between items-center text-xs text-slate-600 font-medium">
                      <span>{t.tuitionFeeLabel}</span>
                      <span className="font-bold text-slate-900">{feeDetails?.tuitionFee.toLocaleString()} ETB</span>
                    </div>

                    {feeDetails && feeDetails.discount > 0 && (
                      <div className="flex justify-between items-center text-xs text-emerald-700 font-semibold">
                        <span>{t.discountLabel}</span>
                        <span>- {feeDetails.discount.toLocaleString()} ETB</span>
                      </div>
                    )}

                    <div className="border-t border-slate-200 pt-2 flex justify-between items-center">
                      <span className="text-xs font-bold text-[#002244]">{t.totalFeeLabel}</span>
                      <span className="text-xl font-black text-[#002244]">{feeDetails?.totalFee.toLocaleString()} ETB</span>
                    </div>
                  </div>

                  {/* Commercial Bank of Ethiopia (CBE) Account Info */}
                  <div className="bg-[#002244]/5 rounded-xl p-4 border border-[#002244]/20 space-y-2">
                    <div className="text-xs font-bold text-[#002244] uppercase tracking-wider">Commercial Bank of Ethiopia (CBE)</div>
                    <div className="text-xs space-y-1 text-slate-700 font-medium">
                      <div className="flex justify-between">
                        <span className="text-slate-600">Account Name:</span>
                        <span className="font-bold text-[#002244]">{settings?.paymentAccounts?.cbe?.accountName || 'OL-BRIGHT International College'}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-600">Account Number:</span>
                        <span className="font-mono font-bold text-[#002244] select-all bg-white px-2 py-0.5 rounded border border-slate-200">{settings?.paymentAccounts?.cbe?.accountNumber || '9596'}</span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-600 pt-1 border-t border-[#002244]/10">
                      Transfer the total fee to the CBE account above and upload your receipt below for instant finance verification.
                    </p>
                  </div>

                  {promoMessage && (
                    <p className={`text-xs ${promoMessage.type === 'success' ? 'text-emerald-700 font-bold' : 'text-rose-600 font-bold'}`}>
                      {promoMessage.text}
                    </p>
                  )}
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wider text-[#002244] block">
                      {t.uploadReceiptLabel}
                    </label>
                    <span className="text-[10px] text-slate-400 font-normal">
                      Auto-Standardizer Active
                    </span>
                  </div>

                  <div className="relative border-2 border-dashed border-slate-300 hover:border-[#002244] bg-slate-50 rounded-xl p-5 text-center transition-all cursor-pointer">
                    <input 
                      type="file" 
                      required
                      accept="image/*,application/pdf"
                      disabled={optimizingReceipt || submitting}
                      onChange={e => handleReceiptFileChange(e.target.files ? e.target.files[0] : null)}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full disabled:cursor-not-allowed"
                    />
                    <div className="flex flex-col items-center justify-center space-y-2 pointer-events-none">
                      {optimizingReceipt ? (
                        <div className="flex flex-col items-center space-y-1.5 py-1">
                          <Loader2 className="w-7 h-7 text-[#C59B27] animate-spin" />
                          <p className="text-xs font-semibold text-[#002244] animate-pulse">
                            {t.optimizingImage}
                          </p>
                        </div>
                      ) : receiptFile ? (
                        <>
                          <div className="flex items-center gap-1.5 max-w-full px-2">
                            <FileText className="w-6 h-6 text-emerald-600 shrink-0" />
                            <p className="text-xs font-bold text-emerald-800 truncate">
                              {receiptFile.name}
                            </p>
                          </div>
                          {receiptMeta && (
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100/80 border border-emerald-300 text-[11px] font-bold text-emerald-900 shadow-xs">
                              {receiptMeta.isOptimized ? (
                                <>
                                  <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                                  <span>{formatFileSize(receiptMeta.originalSize)} → <span className="text-emerald-800">{formatFileSize(receiptMeta.optimizedSize)}</span> ({receiptMeta.reductionPercentage}% {t.reductionLabel})</span>
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                  <span>{formatFileSize(receiptFile.size)} • {t.standardSize}</span>
                                </>
                              )}
                            </div>
                          )}
                          <p className="text-[10px] text-slate-400 underline">
                            {t.changeReceiptFile}
                          </p>
                        </>
                      ) : (
                        <>
                          <Upload className="w-7 h-7 text-slate-400" />
                          <p className="text-xs text-slate-500 font-medium">{t.receiptPlaceholder}</p>
                          <p className="text-[10px] text-slate-400">High-resolution camera photos are automatically minimized & standardized</p>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {submissionError && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-2xl text-xs space-y-1.5 shadow-sm animate-in fade-in">
                    <div className="font-bold flex items-center gap-1.5 text-rose-900">
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>{t.submissionFailedTitle}</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed">{submissionError}</p>
                  </div>
                )}

                <button 
                  type="button"
                  onClick={() => {
                    if (receiptFile) {
                      setStep('REVIEW');
                    }
                  }}
                  disabled={!receiptFile || optimizingReceipt}
                  className="w-full bg-[#C59B27] hover:bg-[#b08820] disabled:opacity-60 text-[#002244] font-extrabold py-3.5 px-6 rounded-2xl flex items-center justify-center space-x-2 transition-all mt-4 shadow-md border border-yellow-500/30 text-xs uppercase tracking-wider"
                >
                  <span>Review Application Details</span>
                  <ChevronRight className="w-4 h-4 text-[#002244]" />
                </button>
              </form>
            ) : (
              /* Step 3: Review & Confirm Step */
              <div className="space-y-5 animate-in fade-in duration-200">
                <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-black text-[#002244] uppercase tracking-wider flex items-center gap-1.5">
                      <ShieldCheck className="w-4.5 h-4.5 text-[#C59B27]" />
                      <span>Review Application</span>
                    </h2>
                    <p className="text-[11px] text-slate-500">Verify your information before final submission</p>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setStep('FORM')}
                    className="text-xs text-[#002244] font-bold underline hover:text-[#C59B27]"
                  >
                    Edit Form
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1.5">
                    <span className="text-[10px] font-bold text-[#002244] uppercase tracking-wider block border-b border-slate-200 pb-1">
                      Academic Choice
                    </span>
                    <p><span className="text-slate-500">Campus:</span> <strong className="text-slate-900">{renderText(campuses.find(c => c.id === formData.campusId)?.name, 'Selected Campus')}</strong></p>
                    <p><span className="text-slate-500">Study Level:</span> <strong className="text-slate-900">{formData.studyLevel}</strong></p>
                    <p><span className="text-slate-500">Program:</span> <strong className="text-slate-900">{renderText(programs.find(p => p.id === formData.programId)?.name, 'Selected Program')}</strong></p>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1.5">
                    <span className="text-[10px] font-bold text-[#002244] uppercase tracking-wider block border-b border-slate-200 pb-1">
                      Personal Details
                    </span>
                    <p><span className="text-slate-500">Full Name:</span> <strong className="text-slate-900">{formData.fullName}</strong></p>
                    <p><span className="text-slate-500">Phone:</span> <strong className="text-slate-900">{formData.phone}</strong></p>
                    <p><span className="text-slate-500">Residence:</span> <strong className="text-slate-900">{formData.residence}</strong></p>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1.5">
                    <span className="text-[10px] font-bold text-[#002244] uppercase tracking-wider block border-b border-slate-200 pb-1">
                      Grade 12 & Entrance
                    </span>
                    <p><span className="text-slate-500">Grade 12 Year:</span> <strong className="text-slate-900">{formData.grade12CompletionYear}</strong></p>
                    <p><span className="text-slate-500">Result Status:</span> <strong className="text-slate-900">{formData.grade12ResultStatus}</strong></p>
                    <p><span className="text-slate-500">Entrance Exam:</span> <strong className="text-slate-900">{formData.entranceExamTaken === 'YES' ? `YES (${formData.entranceExamYear}, Score: ${formData.entranceExamScore})` : 'NO'}</strong></p>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1.5">
                    <span className="text-[10px] font-bold text-[#002244] uppercase tracking-wider block border-b border-slate-200 pb-1">
                      Tuition & Receipt
                    </span>
                    <p><span className="text-slate-500">Registration Fee:</span> <strong className="text-slate-900">{feeDetails?.registrationFee.toLocaleString()} ETB</strong></p>
                    <p><span className="text-slate-500">Tuition Fee:</span> <strong className="text-slate-900">{feeDetails?.tuitionFee.toLocaleString()} ETB</strong></p>
                    <p className="font-bold text-[#002244]"><span className="text-slate-500">Total Payable:</span> {feeDetails?.totalFee.toLocaleString()} ETB</p>
                    <p><span className="text-slate-500">Receipt Attached:</span> <strong className="text-emerald-700">{receiptFile?.name || 'Yes'}</strong></p>
                  </div>
                </div>

                {submissionError && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-2xl text-xs space-y-1.5 shadow-sm animate-in fade-in">
                    <div className="font-bold flex items-center gap-1.5 text-rose-900">
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>{t.submissionFailedTitle}</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed">{submissionError}</p>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep('PAYMENT')}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-4 rounded-xl text-xs transition-all text-center border border-slate-300"
                  >
                    ← Edit Receipt / Fees
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitFinal}
                    disabled={submitting}
                    className="flex-1 bg-[#C59B27] hover:bg-[#b08820] disabled:opacity-60 text-[#002244] font-extrabold py-3.5 px-6 rounded-2xl flex items-center justify-center space-x-2 transition-all shadow-md border border-yellow-500/30 text-xs uppercase tracking-wider"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-[#002244]" />
                        <span>{t.submittingRegistration}</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4 text-[#002244]" />
                        <span>Submit Final Application</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: AI ASSISTANT EMBEDDED */}
        {activeTab === 'AI_SUITE' && (
          <div className="flex-1 flex flex-col p-3 space-y-3 animate-in fade-in duration-200">
            {/* AI Banner */}
            <div className="p-3 bg-gradient-to-r from-[#002244] to-[#0b3c6f] border border-[#C59B27]/30 rounded-xl text-xs space-y-1 text-white">
              <div className="flex items-center space-x-2 text-[#C59B27] font-bold">
                <Bot className="w-4 h-4 text-[#C59B27]" />
                <span>OL-BRIGHT AI Assistant (Gemini 3.6 Flash)</span>
              </div>
              <p className="text-[11px] text-slate-200">
                Ask about admissions, fees, degree programs, TVET, requirements, or check status!
              </p>
            </div>

            {/* Quick Prompts */}
            <div className="flex items-center space-x-1.5 overflow-x-auto text-[10px] scrollbar-none">
              <button
                onClick={() => handleSendAiQuery('What programs do you offer?')}
                className="px-2.5 py-1 bg-white hover:bg-slate-50 text-[#002244] font-semibold border border-slate-200 rounded-full shrink-0 shadow-xs"
              >
                📚 Programs
              </button>
              <button
                onClick={() => handleSendAiQuery('What are tuition fees for Nursing?')}
                className="px-2.5 py-1 bg-white hover:bg-slate-50 text-[#002244] font-semibold border border-slate-200 rounded-full shrink-0 shadow-xs"
              >
                💵 Tuition Fees
              </button>
              <button
                onClick={() => handleSendAiQuery('Where are your campuses located?')}
                className="px-2.5 py-1 bg-white hover:bg-slate-50 text-[#002244] font-semibold border border-slate-200 rounded-full shrink-0 shadow-xs"
              >
                📍 Campuses
              </button>
            </div>

            {/* Chat Box */}
            <div className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl p-3 overflow-y-auto space-y-3 min-h-[300px]">
              {chatMessages.map(m => (
                <div key={m.id} className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl p-2.5 text-xs ${
                    m.sender === 'user'
                      ? 'bg-[#002244] text-white rounded-br-none font-medium'
                      : 'bg-white text-slate-900 border border-slate-200 rounded-bl-none whitespace-pre-wrap shadow-xs'
                  }`}>
                    {m.text}
                  </div>
                  <span className="text-[9px] text-slate-400 mt-0.5 px-1 font-mono">{m.time}</span>
                </div>
              ))}

              {aiLoading && (
                <div className="flex items-center space-x-2 text-xs text-[#002244] bg-white p-2.5 rounded-xl border border-slate-200 w-fit shadow-xs font-semibold">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#C59B27]" />
                  <span>AI searching official database...</span>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* AI Input Form */}
            <form
              onSubmit={e => {
                e.preventDefault();
                handleSendAiQuery();
              }}
              className="flex items-center space-x-2"
            >
              <input
                type="text"
                value={aiInput}
                onChange={e => setAiInput(e.target.value)}
                placeholder="Ask about programs, fees, requirements..."
                className="flex-1 bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#002244] font-medium shadow-xs"
              />
              <button
                type="submit"
                disabled={aiLoading || !aiInput.trim()}
                className="p-2.5 bg-[#002244] hover:bg-[#001730] disabled:opacity-50 text-white rounded-xl shadow-md"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* TAB 4: CAMPUSES */}
        {activeTab === 'CAMPUSES' && (
          <div className="p-4 space-y-4 flex-1 animate-in fade-in duration-200">
            <div className="space-y-3">
              <h3 className="font-bold text-xs uppercase text-[#002244] tracking-wider">OL-BRIGHT International Campuses</h3>

              {campuses.map(c => (
                <div key={c.id} className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-[#002244] text-sm flex items-center space-x-2">
                      <Building2 className="w-4 h-4 text-[#C59B27]" />
                      <span>{renderText(c.name, c.id)} Campus</span>
                    </h4>
                    <span className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded-full ${
                      c.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700'
                    }`}>
                      {c.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 font-medium">{renderText(c.address, '')}</p>
                  <p className="text-xs text-[#002244] font-mono font-bold">Phone: {c.phone}</p>

                  <div className="pt-2 border-t border-slate-100">
                    <button
                      onClick={() => {
                        setFormData(prev => ({ ...prev, campusId: c.id }));
                        setActiveTab('APPLY');
                      }}
                      className="w-full py-2.5 bg-[#002244] hover:bg-[#001730] text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center space-x-1"
                    >
                      <span>Apply for {renderText(c.name, c.id)} Campus</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
