import React, { useState, useEffect } from 'react';
import { CollegeLogo } from '../CollegeLogo';
import { usePublicLanguage, PublicLanguage } from '../../lib/publicLanguage';
import { 
  Menu, 
  X, 
  GraduationCap, 
  BookOpen, 
  Info, 
  Phone, 
  FileText, 
  Library, 
  Newspaper, 
  UserCheck, 
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Globe
} from 'lucide-react';

interface PublicHeaderProps {
  activeTab: string;
  onNavigate: (tab: any) => void;
}

export const PublicHeader: React.FC<PublicHeaderProps> = ({ activeTab, onNavigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [homepageData, setHomepageData] = useState<any>(null);
  const [activeCampuses, setActiveCampuses] = useState<string>('Dire Dawa, Nekemte & Harar');
  const { language, setLanguage, t, renderLocalText } = usePublicLanguage();

  useEffect(() => {
    // Fetch live website content configuration
    fetch('/api/public/homepage')
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data) setHomepageData(data);
      })
      .catch(err => console.error('Failed to load homepage settings:', err));

    // Fetch live campuses configuration
    fetch('/api/public/campuses')
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          const names = data
            .filter((c: any) => c.status === 'ACTIVE')
            .map((c: any) => renderLocalText(c.name, c.id));
          if (names.length > 0) {
            setActiveCampuses(names.join(', '));
          }
        }
      })
      .catch(err => console.error('Failed to load campuses list:', err));
  }, [language]);

  const navLinks = [
    { id: 'HOME', label: t('home', 'Home'), icon: GraduationCap },
    { id: 'ABOUT', label: t('aboutUs', 'About Us'), icon: Info },
    { id: 'PROGRAMS', label: t('programs', 'Programs'), icon: BookOpen },
    { id: 'ADMISSIONS', label: t('admissions', 'Admissions'), icon: FileText },
    { id: 'STUDENT_LOOKUP', label: t('studentPortal', 'Student Portal'), icon: UserCheck },
    { id: 'LIBRARY', label: t('library', 'Library'), icon: Library },
    { id: 'NEWS', label: t('newsMedia', 'News & Media'), icon: Newspaper },
    { id: 'CONTACT', label: t('contact', 'Contact'), icon: Phone },
  ];

  const handleNavClick = (tabId: string) => {
    onNavigate(tabId);
    setMobileMenuOpen(false);
  };

  const handleLogoClick = () => {
    handleNavClick('HOME');
  };

  const showAnnouncement = homepageData?.announcementBar?.enabled ?? true;
  const announcementText = renderLocalText(homepageData?.announcementBar?.text, 'Degree · TVET Level 1–4 · Short-Term IT Certificates · Apply Online');
  const badgeText = renderLocalText(homepageData?.announcementBar?.badgeText, t('admissionsOpen', 'ADMISSIONS OPEN'));

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#C59B27]/30 bg-[#002244] text-white shadow-xl">
      {/* 1. PREMIUM ANNOUNCEMENT MARQUEE BAR */}
      {showAnnouncement && (
        <div className="w-full bg-[#001730] border-b border-[#C59B27]/20 py-1.5 px-3">
          <div className="mx-auto max-w-7xl flex items-center justify-between gap-3 text-[10px] sm:text-xs">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#C59B27]/20 border border-[#C59B27]/50 text-[#C59B27] font-black uppercase tracking-wider shrink-0">
              <Sparkles className="w-3 h-3 text-[#C59B27] animate-pulse" />
              <span>{badgeText}</span>
            </div>

            <div className="relative flex-1 overflow-hidden">
              <div 
                onClick={() => handleNavClick('REGISTER_WEBAPP')}
                className="cursor-pointer whitespace-nowrap animate-marquee hover:[animation-play-state:paused] focus:[animation-play-state:paused] flex items-center gap-6 text-slate-200 font-medium"
              >
                <span>🎓 {announcementText}</span>
                <span className="text-[#C59B27] font-bold">Campuses: {activeCampuses}</span>
                <span className="inline-flex items-center gap-1 font-bold text-[#C59B27] underline decoration-[#C59B27]/50">
                  {t('applyNow', 'APPLY NOW')} <ArrowRight className="w-3 h-3 inline" />
                </span>
              </div>
            </div>

            <button
              onClick={() => handleNavClick('STUDENT_LOOKUP')}
              aria-label="Student Portal"
              className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#002244] hover:bg-[#003366] text-slate-300 hover:text-white border border-slate-700 font-bold shrink-0 text-[10px]"
            >
              <UserCheck className="w-3 h-3 text-[#C59B27]" />
              <span>{t('portal', 'PORTAL')}</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Header Bar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5">
        {/* Brand Logo & Title */}
        <div 
          onClick={handleLogoClick}
          className="flex cursor-pointer items-center gap-2.5 group select-none"
        >
          <div className="transition-transform duration-300 group-hover:scale-105">
            <CollegeLogo size="sm" showText={false} />
          </div>
          <div>
            <span className="block text-base sm:text-lg font-black tracking-wider text-white font-serif leading-none">
              OL-BRIGHT
            </span>
            <span className="block text-[9px] font-bold text-[#C59B27] uppercase tracking-widest mt-0.5">
              {t('internationalCollege', 'International College')}
            </span>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden items-center gap-1 xl:flex">
          {navLinks.map((link) => {
            const isActive = activeTab === link.id;
            const Icon = link.icon;
            return (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-[#C59B27] text-[#002244] shadow-sm'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{link.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Language Selector, Apply Button & Mobile Toggle */}
        <div className="flex items-center gap-2">
          {/* Public Global Language Switcher EN | AM | OM */}
          <div className="flex items-center gap-1 rounded-lg bg-white/10 p-1 border border-white/15 text-[11px] font-black font-mono">
            <Globe className="w-3 h-3 text-[#C59B27] ml-1 hidden sm:block" />
            {(['en', 'am', 'om'] as PublicLanguage[]).map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                className={`px-2 py-0.5 rounded transition-colors uppercase ${
                  language === lang
                    ? 'bg-[#C59B27] text-[#002244] shadow-sm font-bold'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
                title={lang === 'en' ? 'English' : lang === 'am' ? 'Amharic (አማርኛ)' : 'Afaan Oromoo'}
              >
                {lang}
              </button>
            ))}
          </div>

          <button
            onClick={() => handleNavClick('REGISTER_WEBAPP')}
            className="hidden sm:block rounded-full bg-[#C59B27] px-4 py-1.5 text-[11px] font-black uppercase tracking-wider text-[#002244] shadow-md transition-all hover:scale-105 active:scale-95"
          >
            {t('applyNow', 'Apply Now')}
          </button>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg p-2 text-slate-200 hover:bg-white/10 hover:text-white xl:hidden min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-[#C59B27]/30 bg-[#001730] px-4 py-4 xl:hidden shadow-2xl">
          <nav className="flex flex-col space-y-1">
            {navLinks.map((link) => {
              const isActive = activeTab === link.id;
              const Icon = link.icon;
              return (
                <button
                  key={link.id}
                  onClick={() => handleNavClick(link.id)}
                  className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-bold transition-all min-h-[44px] ${
                    isActive
                      ? 'bg-[#C59B27] text-[#002244]'
                      : 'text-slate-200 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 text-[#C59B27]" />
                  <span>{link.label}</span>
                </button>
              );
            })}

            <div className="pt-2 border-t border-slate-800 mt-2 flex flex-col gap-2">
              <button
                onClick={() => handleNavClick('VERIFY_DOCUMENT')}
                className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-bold text-slate-300 hover:bg-white/5 min-h-[44px]"
              >
                <ShieldCheck className="w-4 h-4 text-[#C59B27]" />
                <span>{t('verifyDocument', 'Verify Document')}</span>
              </button>

              <button
                onClick={() => handleNavClick('REGISTER_WEBAPP')}
                className="flex items-center justify-center gap-2 rounded-lg bg-[#C59B27] px-3.5 py-3 text-sm font-black text-[#002244] uppercase tracking-wider shadow-lg min-h-[44px]"
              >
                <span>{t('applyNow', 'Apply Now')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
