import React, { createContext, useContext, useState, useEffect } from 'react';
import { renderText as baseRenderText } from './api';

export type PublicLanguage = 'en' | 'am' | 'om';

export const PUBLIC_STORAGE_KEY = 'olbright_public_language';

export const PUBLIC_TRANSLATIONS: Record<PublicLanguage, Record<string, string>> = {
  en: {
    home: 'Home',
    aboutUs: 'About Us',
    programs: 'Programs',
    admissions: 'Admissions',
    studentPortal: 'Student Portal',
    library: 'Library',
    newsMedia: 'News & Media',
    contact: 'Contact',
    applyNow: 'Apply Now',
    verifyDocument: 'Verify Document',
    admissionsOpen: 'ADMISSIONS OPEN',
    applicationDeadline: 'APPLICATION DEADLINE',
    daysLeft: 'DAYS LEFT',
    hoursLeft: 'HOURS LEFT',
    admissionsClosed: 'ADMISSIONS CLOSED',
    deadlineNotAvailable: 'DEADLINE NOT AVAILABLE',
    readyToStart: 'Ready to Start Your Future at OL-BRIGHT?',
    joinAccredited: 'Join our accredited Degree, TVET, and Short-term IT programs in Dire Dawa or Nekemte.',
    applyOnlineNow: 'Apply Online Now',
    ourCampuses: 'Our Campuses',
    navigation: 'Navigation',
    studentPortals: 'Student Portals',
    privacyPolicy: 'Privacy Policy',
    contactAdministration: 'Contact Administration',
    allRightsReserved: 'All Rights Reserved.',
    accreditedBadge: 'Fully Accredited by MoE & ETA Ethiopia',
    internationalCollege: 'International College',
    portal: 'PORTAL',
    contactUs: 'Contact Us',
    explorePrograms: 'Explore Programs',
    quickActions: 'Quick Actions',
    campusShowcase: 'Campus Showcase',
    frequentlyAsked: 'Frequently Asked Questions',
    latestNews: 'Latest News & Announcements',
    studentServices: 'Student Services',
    learnMore: 'Learn More',
    callUs: 'Call Us',
    whatsappUs: 'WhatsApp Us',
  },
  am: {
    home: 'መነሻ',
    aboutUs: 'ስለ እኛ',
    programs: 'የትምህርት ፕሮግራሞች',
    admissions: 'ምዝገባና ቅበላ',
    studentPortal: 'የተማሪ ፖርታል',
    library: 'ቤተ-መጽሐፍት',
    newsMedia: 'ዜናና መረጃ',
    contact: 'ግንኙነት',
    applyNow: 'አሁኑኑ ይመዝገቡ',
    verifyDocument: 'ሰነድ ያረጋግጡ',
    admissionsOpen: 'ምዝገባ ተከፍቷል',
    applicationDeadline: 'የምዝገባ ማብቂያ ቀን',
    daysLeft: 'ቀናት ቀርተዋል',
    hoursLeft: 'ሰዓታት ቀርተዋል',
    admissionsClosed: 'ምዝገባ ተዘጋል',
    deadlineNotAvailable: 'የማብቂያ ቀን አልተገለጸም',
    readyToStart: 'ወደ ኦል-ብራይት መግባት ይፈልጋሉ?',
    joinAccredited: 'በድሬዳዋ ወይም በነቀምቴ በዲግሪ፣ ቲቪኢቲ እና በአጭር ጊዜ ስልጠናዎች ይመዝገቡ።',
    applyOnlineNow: 'በኦንላይን ይመዝገቡ',
    ourCampuses: 'ካምፓሶቻችን',
    navigation: 'የድረ-ገጽ ማውጫ',
    studentPortals: 'የተማሪዎች ፖርታል',
    privacyPolicy: 'የግላዊነት ፖሊሲ',
    contactAdministration: 'አስተዳደሩን ያግኙ',
    allRightsReserved: 'መብቱ በሕግ የተጠበቀ ነው።',
    accreditedBadge: 'በትምህርት ሚኒስቴርና ኤታ ዕውቅና የተሰጠው',
    internationalCollege: 'ኢንተርናሽናል ኮሌጅ',
    portal: 'ፖርታል',
    contactUs: 'ያግኙን',
    explorePrograms: 'ፕሮግራሞችን ይመልከቱ',
    quickActions: 'ፈጣን እርምጃዎች',
    campusShowcase: 'የካምፓስ መረጃ',
    frequentlyAsked: 'ተደጋግመው የሚጠየቁ ጥያቄዎች',
    latestNews: 'አዳዲስ ዜናዎችና ማስታወቂያዎች',
    studentServices: 'የተማሪዎች አገልግሎት',
    learnMore: 'ተጨማሪ ያንብቡ',
    callUs: 'ደውሉልን',
    whatsappUs: 'በዋትስአፕ ያግኙን',
  },
  om: {
    home: 'Fuula Duraa',
    aboutUs: 'Sinaa Keessan',
    programs: 'Sagantaalee Barnootaa',
    admissions: 'Galmeen Banamaadha',
    studentPortal: 'Poortaal Barattootaa',
    library: 'Mana Kitaabaa',
    newsMedia: 'Oduu fi Odeeffannoo',
    contact: 'Nu Quunnamaa',
    applyNow: 'Amma Galmaa\'aa',
    verifyDocument: 'Ragaa Mirkaneessi',
    admissionsOpen: 'GALMEEN BANAMAADHA',
    applicationDeadline: 'GUYYAA GALMEEN XUMURAMU',
    daysLeft: 'GUYYOOTA HAFAN',
    hoursLeft: 'SA\'AATII HAFAN',
    admissionsClosed: 'GALMEEN CUFAMEERA',
    deadlineNotAvailable: 'GUYYAAN XUMURAA HIN JIRU',
    readyToStart: 'Gara OL-BRIGHT Dhufuuf Qophiidhaa?',
    joinAccredited: 'Sagantaalee Digrii, TVET fi leenjii gabaabaa Diredawaa fi Naqamteetti galmaa\'aa.',
    applyOnlineNow: 'Toora Interneetiin Galmaa\'aa',
    ourCampuses: 'Kaampaasota Keenya',
    navigation: 'Kutaalee Weebsaayitii',
    studentPortals: 'Poortaalii Barattootaa',
    privacyPolicy: 'Imaammata Dhoksaadhaa',
    contactAdministration: 'Bulchiinsa Quunnamaa',
    allRightsReserved: 'Mirgi Kan Eegameedha.',
    accreditedBadge: 'Ministeera Barnootaa fi ETA n Beekamtii Kan Qabu',
    internationalCollege: 'Koolleejjii Idil-addunyaa',
    portal: 'POORTAAL',
    contactUs: 'Nu Quunnamaa',
    explorePrograms: 'Sagantaalee Ilaalaa',
    quickActions: 'Tarkaanfii Saffisaa',
    campusShowcase: 'Odeeffannoo Kaampaasii',
    frequentlyAsked: 'Gaaffilee Yeroo Baay\'ee Gaafataman',
    latestNews: 'Oduu fi Beeksisa Haaraa',
    studentServices: 'Tajaajila Barattootaa',
    learnMore: 'Dabalata Dubbisaa',
    callUs: 'Nuuf Bilbilaa',
    whatsappUs: 'WhatsAppn Nu Quunnamaa',
  }
};

interface PublicLanguageContextType {
  language: PublicLanguage;
  setLanguage: (lang: PublicLanguage) => void;
  t: (key: string, fallback?: string) => string;
  renderLocalText: (obj: any, fallback?: string) => string;
}

const PublicLanguageContext = createContext<PublicLanguageContextType>({
  language: 'en',
  setLanguage: () => {},
  t: (key: string, fallback = '') => PUBLIC_TRANSLATIONS.en[key] || fallback || key,
  renderLocalText: (obj: any, fallback = '') => baseRenderText(obj, fallback, 'en'),
});

export const PublicLanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<PublicLanguage>(() => {
    if (typeof window === 'undefined') return 'en';
    try {
      const saved = localStorage.getItem(PUBLIC_STORAGE_KEY);
      if (saved === 'en' || saved === 'am' || saved === 'om') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'en';
  });

  const setLanguage = (lang: PublicLanguage) => {
    setLanguageState(lang);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(PUBLIC_STORAGE_KEY, lang);
      } catch {
        // ignore
      }
    }
  };

  const t = (key: string, fallback = ''): string => {
    const dict = PUBLIC_TRANSLATIONS[language] || PUBLIC_TRANSLATIONS.en;
    if (dict[key]) return dict[key];
    if (PUBLIC_TRANSLATIONS.en[key]) return PUBLIC_TRANSLATIONS.en[key];
    return fallback || key;
  };

  const renderLocalText = (obj: any, fallback: string = ''): string => {
    return baseRenderText(obj, fallback, language);
  };

  return (
    <PublicLanguageContext.Provider value={{ language, setLanguage, t, renderLocalText }}>
      {children}
    </PublicLanguageContext.Provider>
  );
};

export const usePublicLanguage = () => useContext(PublicLanguageContext);
