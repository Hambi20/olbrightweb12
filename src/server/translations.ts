import { Language } from '../types';

export interface BotTranslation {
  enterPaymentRefPrompt: string;
  confirmedDesc: string;
  btnCheckStatus: string;
  welcomeHeader: string;
  selectOption: string;
  btnRegister: string;
  btnPrograms: string;
  btnDuration: string;
  btnAbout: string;
  btnFees: string;
  btnCampuses: string;
  btnContact: string;
  btnLanguage: string;
  btnLibrary: string;
  btnSIS: string;
  btnLMS: string;
  btnAttendance: string;
  btnReport: string;
  btnSDK: string;
  btnAiAssistant: string;
  catAdmissions: string;
  catStudentPortal: string;
  catLearning: string;
  catAi: string;
  catFinance: string;
  catCollege: string;
  catSettings: string;
  btnApply: string;
  btnRequirements: string;
  btnTrackApp: string;
  btnMyProfile: string;
  btnStudentIdCard: string;
  btnGrades: string;
  btnAssignments: string;
  btnFinancialHistory: string;
  btnNewsEvents: string;
  btnBack: string;
  btnCancel: string;
  btnConfirm: string;
  btnEdit: string;
  btnHome: string;
  btnYes: string;
  btnNo: string;
  selectCampusPrompt: string;
  comingSoonMessage: string;
  selectEntrancePrompt: string;
  enterEntranceResultPrompt: string;
  invalidEntranceResultMsg: string;
  reviewEntranceResult: string;
  selectLevelPrompt: string;
  selectProgramPrompt: string;
  enterNamePrompt: string;
  enterPhonePrompt: string;
  btnSharePhone: string;
  enterResidencePrompt: string;
  promptReferral: string;
  enterReferralCode: string;
  referralApplied: string;
  referralInvalid: string;
  reviewTitle: string;
  reviewName: string;
  reviewPhone: string;
  reviewCampus: string;
  reviewEntrance: string;
  reviewLevel: string;
  reviewProgram: string;
  reviewResidence: string;
  reviewReferral: string;
  reviewCorrectPrompt: string;
  feeTitle: string;
  regFeeLabel: string;
  tuitionFeeLabel: string;
  subtotalLabel: string;
  discountLabel: string;
  totalDueLabel: string;
  paymentInstructions: string;
  uploadReceiptPrompt: string;
  enterRefNumPrompt: string;
  btnUploadImage: string;
  btnEnterRefNum: string;
  pendingVerificationMsg: string;
  confirmedTitle: string;
  registrationNumberLabel: string;
  welcomeStudentMsg: string;
  duplicateTitle: string;
  duplicateMsg: string;
  btnViewApplication: string;
  btnCompletePayment: string;
  btnContactCollege: string;
  myProgramTitle: string;
  durationLabel: string;
  requirementsLabel: string;
  statusVerified: string;
  statusPending: string;
  statusRejected: string;
  rejectionReasonLabel: string;
  resubmitPaymentBtn: string;
  langSelectPrompt: string;
  btnResumeDraft: string;
  btnStartFresh: string;
  draftFoundPrompt: string;
  cancelPrompt: string;
  btnConfirmCancel: string;
  btnAbortCancel: string;
}

export const botTranslations: Record<Language, BotTranslation> = {
  om: {
    enterPaymentRefPrompt: 'Maaloo lakkoofsa ragaa kaffaltii (Reference Number) galchaa:',
    confirmedDesc: 'Kaffaltiin keessan sirnaan galmaa\'eera. Of-eeggannoodhaan ni mirkaneeffama.',
    btnCheckStatus: 'Haala Ilaali',
    welcomeHeader: 'Welcome to OL-BRIGHT International College\n"SECURE YOUR FUTURE"',
    selectOption: 'Maal gochuu barbaadda?',
    btnRegister: 'Galmaa\'uu',
    btnPrograms: 'Sagantaa Barnootaa',
    btnDuration: 'Turtii Barnootaa',
    btnAbout: 'Waa\'ee Keenya',
    btnFees: 'Kaffaltii fi Gatii',
    btnCampuses: 'Dameewwan Keenya',
    btnContact: 'Nu Qunnamaa',
    btnLanguage: 'Afaan',
    btnLibrary: 'Laayibrarii Diijitaalaa (20M+ Books)',
    btnSIS: 'Grade & Transcript (SIS)',
    btnLMS: 'Koorsii fi Kaalasa (LMS)',
    btnAttendance: 'Hordoffii Hirmannaa (Attendance)',
    btnReport: 'Gargaarsa fi Deeggarsa (Help Desk)',
    btnSDK: 'Developer SDKs (Dev)',
    btnAiAssistant: 'OL-BRIGHT AI Assistant',
    catAdmissions: 'Admissions & Registration',
    catStudentPortal: 'Student Academic Portal',
    catLearning: 'Learning & E-Library',
    catAi: 'OL-BRIGHT AI Suite',
    catFinance: 'Tuition & Finance',
    catCollege: 'College & Campuses',
    catSettings: 'Settings & Account',
    btnApply: 'Apply for Admission',
    btnRequirements: 'Admission Requirements',
    btnTrackApp: 'Track Application Status',
    btnMyProfile: 'My Student Profile',
    btnStudentIdCard: 'Student Digital ID Card',
    btnGrades: 'Grades & Academic Records (SIS)',
    btnAssignments: 'Courses & Assignments (LMS)',
    btnFinancialHistory: 'Payment Status & History',
    btnNewsEvents: 'College News & Announcements',
    btnBack: 'Deebi\'i',
    btnCancel: 'Haqi',
    btnConfirm: 'Mirkaneessi',
    btnEdit: 'Sirreessi',
    btnHome: 'Gara Menu',
    btnYes: 'Eeyyee',
    btnNo: 'Lakki',
    btnResumeDraft: 'Itti fufi',
    btnStartFresh: 'Galmee haaraa jalqabi',
    draftFoundPrompt: 'Galmee unka irra jiru duraan seensifte qabda. Maal gochuu barbaadda?',
    cancelPrompt: 'Mirkaneessi: Galmee kana haquu fi odeeffannoo haqamuun isaa mirkanaa\'aadha?',
    btnConfirmCancel: 'Eeyyee, Haqi',
    btnAbortCancel: 'Lakki, Itti Fufi',
    selectCampusPrompt: 'Damee Kolleejjii filadhu:',
    comingSoonMessage: 'OL-BRIGHT International College\nGalmeen damee kanaaf yeroo dhiyootti eegala.\n\nComing soon / Yeroo dhiyootti.',
    selectEntrancePrompt: 'Galmee yeroo kamiif?',
    enterEntranceResultPrompt: 'Maaloo Qabxii Qormaata Seensaa / National Exam Result keessan lakkoofsaan galchaa (Fakkeenya: 385 ykn 52):',
    invalidEntranceResultMsg: 'Maaloo lakkoofsa sirrii qofa galchaa! (Fakkeenya: 385 ykn 52)',
    reviewEntranceResult: 'Qabxii Seensaa (Entrance Result)',
    selectLevelPrompt: 'Sadarkaa barnootaa filadhu:',
    selectProgramPrompt: 'Sagantaa barnootaa filadhu:',
    enterNamePrompt: 'Maqaa kee guutuu galchi (Fakkeenya: Caalaa Badhaasaa Tolaa):',
    enterPhonePrompt: 'Lakkoofsa bilbilaa kee galchi ykn ergi:',
    btnSharePhone: 'Lakkoofsa Bilbilaa Qoodqbadhu',
    enterResidencePrompt: 'Bakka jireenyaa kee (Magaalaa/Naannoo) galchi:',
    promptReferral: 'Koodii referral ykn beeksisaa qabdaa?',
    enterReferralCode: 'Mee koodii beeksisaa/referral kee galchi (Fakkeenya: OLB25):',
    referralApplied: 'Koodii sirrii dha! Hir\'ifamni hojiirra ooleera.',
    referralInvalid: 'Koodiin galchitan hin argamne ykn hojiirra hin oolu. Hir\'ifama malee itti fufama.',
    reviewTitle: 'ODEEFFANNOO GALMEE KEE',
    reviewName: 'Maqaa',
    reviewPhone: 'Bilbila',
    reviewCampus: 'Damee',
    reviewEntrance: 'Entrance',
    reviewLevel: 'Sadarkaa',
    reviewProgram: 'Sagantaa',
    reviewResidence: 'Bakka Jireenyaa',
    reviewReferral: 'Referral',
    reviewCorrectPrompt: 'Odeeffannoon kun sirrii dha?',
    feeTitle: 'KAFFALTII GALMEE',
    regFeeLabel: 'Kaffaltii Galmee (Registration Fee)',
    tuitionFeeLabel: 'Kaffaltii Ji\'a Jalqabaa (First Month Tuition)',
    subtotalLabel: 'Ida\'ama (Subtotal)',
    discountLabel: 'Hir\'ifama (Discount)',
    totalDueLabel: 'IDA\'AMA WALIGALA (TOTAL)',
    paymentInstructions: 'KAFFALTII\n\nKaffaltii armaan olii herrega kolleejjichaa kaniin keessaa tokkoon kaffaluun ragaa ergaa:',
    uploadReceiptPrompt: 'Ragaa kaffaltii kee (Screenshot/Receipt ykn Lakkoofsa Herregaa) asitti olkaa\'i:',
    enterRefNumPrompt: 'Mee lakkoofsa wabii kaffaltii (Transaction/Reference number) galchi:',
    btnUploadImage: 'Screenshot Olkaa\'i',
    btnEnterRefNum: 'Reference Number Galchi',
    pendingVerificationMsg: 'Ragaan kaffaltii kee ergameera. Mirkaneessiin bulchitoota kolleejjichatiin raawwatamaa jira. Yeroo gabaabaa keessatti xumura ergaa siif ergina!',
    confirmedTitle: 'GALMEEN KEE MILKAA\'EERA!',
    registrationNumberLabel: 'Lakkoofsa Galmee',
    welcomeStudentMsg: 'Baga gara OL-BRIGHT International College dhuftan!',
    duplicateTitle: 'GALMEEN DURAAN JIRA',
    duplicateMsg: 'Lakkoofsa bilbilaa ykn akkaawuntiin kanaan galmeen duraan jiraatu argameera.',
    btnViewApplication: 'Galmee Koo Ilaali',
    btnCompletePayment: 'Kaffaltii Xumuri',
    btnContactCollege: 'Nu Qunnamaa',
    myProgramTitle: 'Odeeffannoo Sagantaa',
    durationLabel: 'Turtii Barnootaa',
    requirementsLabel: 'Ulaagaa Seensa',
    statusVerified: 'Mirkanaa\'eera',
    statusPending: 'Mirkaneessa Dhaabaa',
    statusRejected: 'Hin Mirkanaagnee',
    rejectionReasonLabel: 'Sababa Hin Mirkanaagnee',
    resubmitPaymentBtn: 'Ragaa Kaffaltii Irra Deebi\'ii Olkaa\'i',
    langSelectPrompt: 'Afaan kee filadhu / Select your language / ቋንቋ ይምረጡ:'
  },
  am: {
    enterPaymentRefPrompt: 'እባክዎ የክፍያ ማረጋገጫ ቁጥር (Reference Number) ያስገቡ:',
    confirmedDesc: 'ክፍያዎ በትክክል ተመዝግቧል። በአስተዳዳሪ ሲረጋገጥ ይነግርዎታል።',
    btnCheckStatus: 'ሁኔታ ይመልከቱ',
    welcomeHeader: 'እንኳን ወደ OL-BRIGHT International College በደህና መጡ!\n"SECURE YOUR FUTURE"',
    selectOption: 'ምን ማድረግ ይፈልጋሉ?',
    btnRegister: 'መመዝገብ',
    btnPrograms: 'የትምህርት ፕሮግራሞች',
    btnDuration: 'የትምህርት ጊዜ (Duration)',
    btnAbout: 'ስለ እኛ',
    btnFees: 'ክፍያና ዋጋ',
    btnCampuses: 'ቅርንጫፎቻችን',
    btnContact: 'ያግኙን',
    btnLanguage: 'ቋንቋ',
    btnLibrary: 'ዲጂታል ቤተ-መጽሐፍት (20M+ Books)',
    btnSIS: 'ውጤትና ትራንስክሪፕት (SIS)',
    btnLMS: 'የመማሪያ ፖርታል (LMS)',
    btnAttendance: 'የክፍል መገኘት (Attendance)',
    btnReport: 'የእርዳታና ድጋፍ ማዕከል (Help Desk)',
    btnSDK: 'Developer SDKs (Dev)',
    btnAiAssistant: 'ኦል-ብራይት ኤአይ ረዳት',
    catAdmissions: 'ቅበላና ምዝገባ (Admissions)',
    catStudentPortal: 'የተማሪ ፖርታል (Student Portal)',
    catLearning: 'ትምህርትና ዲጂታል ቤተ-መጽሐፍት',
    catAi: 'ኦል-ብራይት ኤአይ Suite',
    catFinance: 'ክፍያና ፋይናንስ (Tuition)',
    catCollege: 'ኮሌጅና ቅርንጫፎች',
    catSettings: 'መቼቶችና መለያ',
    btnApply: 'የመግቢያ ማመልከቻ',
    btnRequirements: 'የመግቢያ መስፈርቶች',
    btnTrackApp: 'የማመልከቻ ሁኔታ',
    btnMyProfile: 'የተማሪ መገለጫ (Profile)',
    btnStudentIdCard: 'ዲጂታል የተማሪ መታወቂያ',
    btnGrades: 'ውጤትና ትራንስክሪፕት (SIS)',
    btnAssignments: 'ኮርሶችና ምደባዎች (LMS)',
    btnFinancialHistory: 'የክፍያ ታሪክና ደረሰኝ',
    btnNewsEvents: 'ዜናዎችና ማስታወቂያዎች',
    btnBack: 'ተመለስ',
    btnCancel: 'ሰርዝ',
    btnConfirm: 'አረጋግጥ',
    btnEdit: 'አስተካክል',
    btnHome: 'ወደ ማውጫ',
    btnYes: 'አዎ',
    btnNo: 'አይ',
    btnResumeDraft: 'ይቀጥሉ',
    btnStartFresh: 'አዲስ ምዝገባ ጀምር',
    draftFoundPrompt: 'ያልተጠናቀቀ የምዝገባ መረጃ አለዎት። ምን ማድረግ ይፈልጋሉ?',
    cancelPrompt: 'እርግጠኛ ነዎት? ይህንን ምዝገባ መሠረዝ ይፈልጋሉ?',
    btnConfirmCancel: 'አዎ፣ ሰርዝ',
    btnAbortCancel: 'አይ፣ ቀጥል',
    selectCampusPrompt: 'የኮሌጁን ቅርንጫፍ ይምረጡ:',
    comingSoonMessage: 'OL-BRIGHT International College\nለዚህ ቅርንጫፍ ምዝገባ በቅርቡ ይጀምራል።\n\nComing soon / በቅርብ ቀን።',
    selectEntrancePrompt: 'የትኛውን የምዝገባ ወቅት ይፈልጋሉ?',
    enterEntranceResultPrompt: 'እባክዎ የከፍተኛ ትምህርት መግቢያ ውጤትዎን በቁጥር ያስገቡ (ምሳሌ: 385 ወይም 52):',
    invalidEntranceResultMsg: 'እባክዎ ትክክለኛ ቁጥር ብቻ ያስገቡ! (ምሳሌ: 385 ወይም 52)',
    reviewEntranceResult: 'የመግቢያ ውጤት (Entrance Result)',
    selectLevelPrompt: 'የትምህርት ደረጃ ይምረጡ:',
    selectProgramPrompt: 'የትምህርት ፕሮግራም ይምረጡ:',
    enterNamePrompt: 'ሙሉ ስምዎን ያስገቡ (ምሳሌ: ቻላ በዳሳ):',
    enterPhonePrompt: 'የስልክ ቁጥርዎን ያስገቡ ወይም ያጋሩ:',
    btnSharePhone: 'የስልክ ቁጥር አጋራ',
    enterResidencePrompt: 'የመኖሪያ ቦታዎን (ከተማ/አካባቢ) ያስገቡ:',
    promptReferral: 'የሪፈራል ወይም የማስተዋወቂያ ኮድ አለዎት?',
    enterReferralCode: 'እባክዎ የሪፈራል ኮድዎን ያስገቡ (ምሳሌ: OLB25):',
    referralApplied: 'ትክክለኛ ኮድ! ቅናሹ ተተግብሯል።',
    referralInvalid: 'የገባው ኮድ አልተገኘም። ያለቅናሽ ይቀጥላል።',
    reviewTitle: 'የምዝገባ መረጃዎ',
    reviewName: 'ስም',
    reviewPhone: 'ስልክ',
    reviewCampus: 'ቅርንጫፍ',
    reviewEntrance: 'የትምህርት ዘመን',
    reviewLevel: 'ደረጃ',
    reviewProgram: 'ፕሮግራም',
    reviewResidence: 'የመኖሪያ ቦታ',
    reviewReferral: 'ሪፈራል',
    reviewCorrectPrompt: 'ይህ መረጃ ትክክል ነው?',
    feeTitle: 'የምዝገባ ክፍያ',
    regFeeLabel: 'የምዝገባ ክፍያ',
    tuitionFeeLabel: 'የመጀመሪያ ወር ክፍያ',
    subtotalLabel: 'ድምር',
    discountLabel: 'ቅናሽ',
    totalDueLabel: 'ጠቅላላ የሚከፈል',
    paymentInstructions: 'ክፍያ\n\nእባክዎ አጠቃላይ ክፍያውን በኮሌጁ የባንክ አካውንት ይክፈሉ:',
    uploadReceiptPrompt: 'የክፍያ ደረሰኝ (ስክሪንሾት ወይም የማጣቀሻ ቁጥር) እዚህ ይላኩ:',
    enterRefNumPrompt: 'እባክዎ የክፍያ ማጣቀሻ ቁጥር (Ref Number) ያስገቡ:',
    btnUploadImage: 'ስክሪንሾት ስቀል',
    btnEnterRefNum: 'Ref Number አስገባ',
    pendingVerificationMsg: 'የክፍያ ደረሰኝዎ ደርሶናል! በኮሌጁ አስተዳደር እየተረጋገጠ ነው። በቅርቡ መልስ እንልካለን።',
    confirmedTitle: 'ምዝገባዎ ተሳክቷል!',
    registrationNumberLabel: 'የምዝገባ ቁጥር',
    welcomeStudentMsg: 'እንኳን ወደ OL-BRIGHT International College በደህና መጡ!',
    duplicateTitle: 'ነባር ምዝገባ ተገኝቷል',
    duplicateMsg: 'በዚህ የስልክ ቁጥር ወይም አካውንት ቀደም ሲል የተደረገ ምዝገባ አለ።',
    btnViewApplication: 'ምዝገባዬን እይ',
    btnCompletePayment: 'ክፍያ ፈፅም',
    btnContactCollege: 'ያግኙን',
    myProgramTitle: 'የፕሮግራም መረጃ',
    durationLabel: 'የትምህርት ጊዜ',
    requirementsLabel: 'መመዘኛ',
    statusVerified: 'ተረጋግጧል',
    statusPending: 'ማረጋገጫ በመጠበቅ ላይ',
    statusRejected: 'አልተረጋገጠም',
    rejectionReasonLabel: 'የአልተረጋገጠበት ምክንያት',
    resubmitPaymentBtn: 'የክፍያ ደረሰኝ እንደገና ስቀል',
    langSelectPrompt: 'ቋንቋ ይምረጡ / Choose language / Afaan filadhu:'
  },
  en: {
    enterPaymentRefPrompt: 'Please enter the payment reference number:',
    confirmedDesc: 'Your payment details have been recorded and are awaiting admin verification.',
    btnCheckStatus: 'Check Status',
    welcomeHeader: 'Welcome to\nOL-BRIGHT International College\n"SECURE YOUR FUTURE"',
    selectOption: 'What would you like to do?',
    btnRegister: 'Register Now',
    btnPrograms: 'Academic Programs',
    btnDuration: 'Program Duration',
    btnAbout: 'About Us',
    btnFees: 'Fees & Tuition',
    btnCampuses: 'Campuses',
    btnContact: 'Contact Us',
    btnLanguage: 'Language',
    btnLibrary: 'Digital E-Library (20M+ Books)',
    btnSIS: 'Student Grades & Transcript (SIS)',
    btnLMS: 'LMS Courses & Lectures',
    btnAttendance: 'Attendance Tracker',
    btnReport: 'Help Desk & Support',
    btnSDK: 'Developer SDKs (Dev)',
    btnAiAssistant: 'OL-BRIGHT AI Assistant',
    catAdmissions: 'Admissions & Registration',
    catStudentPortal: 'Student Portal',
    catLearning: 'Learning & E-Library',
    catAi: 'OL-BRIGHT AI Suite',
    catFinance: 'Tuition & Finance',
    catCollege: 'College & Campuses',
    catSettings: 'Settings & Account',
    btnApply: 'Apply for Admission',
    btnRequirements: 'Admission Requirements',
    btnTrackApp: 'Track Application Status',
    btnMyProfile: 'My Student Profile',
    btnStudentIdCard: 'Student ID Card',
    btnGrades: 'Grades & Transcript (SIS)',
    btnAssignments: 'Assignments & Courses (LMS)',
    btnFinancialHistory: 'Payment Status & History',
    btnNewsEvents: 'News & Announcements',
    btnBack: 'Back',
    btnCancel: 'Cancel',
    btnConfirm: 'Confirm',
    btnEdit: 'Edit',
    btnHome: 'Main Menu',
    btnYes: 'Yes',
    btnNo: 'No',
    btnResumeDraft: 'Resume Draft',
    btnStartFresh: 'Start New Registration',
    draftFoundPrompt: 'You have an incomplete registration draft. What would you like to do?',
    cancelPrompt: 'Confirm: Do you want to cancel and discard this registration draft?',
    btnConfirmCancel: 'Yes, Cancel Draft',
    btnAbortCancel: 'No, Keep Editing',
    selectCampusPrompt: 'Select College Campus:',
    comingSoonMessage: 'OL-BRIGHT International College\nRegistration for this campus has not started yet.\n\nComing soon / Yeroo dhiyootti.',
    selectEntrancePrompt: 'Select Academic Intake:',
    enterEntranceResultPrompt: 'Please enter your Grade 12 / National Entrance Exam Result by number (Example: 385 or 52):',
    invalidEntranceResultMsg: 'Please enter a valid number only! (Example: 385 or 52)',
    reviewEntranceResult: 'Entrance Exam Result',
    selectLevelPrompt: 'Select Study Level:',
    selectProgramPrompt: 'Select Academic Program:',
    enterNamePrompt: 'Enter your full name (Example: Chala Badasa Tola):',
    enterPhonePrompt: 'Enter your phone number or click Share Contact:',
    btnSharePhone: 'Share Phone Number',
    enterResidencePrompt: 'Enter your current residence location (City/Region):',
    promptReferral: 'Do you have a referral or promo code?',
    enterReferralCode: 'Please enter your referral code (Example: OLB25):',
    referralApplied: 'Referral code applied successfully!',
    referralInvalid: 'Invalid or expired referral code. Continuing without discount.',
    reviewTitle: 'REGISTRATION REVIEW',
    reviewName: 'Full Name',
    reviewPhone: 'Phone',
    reviewCampus: 'Campus',
    reviewEntrance: 'Entrance Intake',
    reviewLevel: 'Study Level',
    reviewProgram: 'Program',
    reviewResidence: 'Residence',
    reviewReferral: 'Referral Code',
    reviewCorrectPrompt: 'Is this information correct?',
    feeTitle: 'REGISTRATION FEE BREAKDOWN',
    regFeeLabel: 'Registration Fee',
    tuitionFeeLabel: 'First Month Tuition',
    subtotalLabel: 'Subtotal',
    discountLabel: 'Discount Applied',
    totalDueLabel: 'TOTAL AMOUNT DUE',
    paymentInstructions: 'PAYMENT METHOD\n\nPlease transfer the total amount to the college bank account below:',
    uploadReceiptPrompt: 'Upload payment screenshot/receipt or enter reference number:',
    enterRefNumPrompt: 'Please enter the transaction reference number:',
    btnUploadImage: 'Upload Screenshot',
    btnEnterRefNum: 'Enter Ref Number',
    pendingVerificationMsg: 'Payment receipt submitted! College admins are verifying your payment. Confirmation will be sent shortly.',
    confirmedTitle: 'REGISTRATION SUCCESSFUL!',
    registrationNumberLabel: 'Registration Number',
    welcomeStudentMsg: 'Welcome to OL-BRIGHT International College!',
    duplicateTitle: 'EXISTING APPLICATION FOUND',
    duplicateMsg: 'An application associated with this phone number or account already exists.',
    btnViewApplication: 'View Application',
    btnCompletePayment: 'Complete Payment',
    btnContactCollege: 'Contact Support',
    myProgramTitle: 'Program Details',
    durationLabel: 'Duration',
    requirementsLabel: 'Entry Requirements',
    statusVerified: 'Verified',
    statusPending: 'Pending Verification',
    statusRejected: 'Payment Rejected',
    rejectionReasonLabel: 'Rejection Reason',
    resubmitPaymentBtn: 'Resubmit Payment Receipt',
    langSelectPrompt: 'Select your preferred language / Afaan kee filadhu / ቋንቋ ይምረጡ:'
  }
};
