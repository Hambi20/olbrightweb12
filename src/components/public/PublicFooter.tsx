import React, { useState, useEffect } from 'react';
import { CollegeLogo } from '../CollegeLogo';
import { usePublicLanguage } from '../../lib/publicLanguage';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  GraduationCap, 
  Award, 
  Send, 
  Clock, 
  ExternalLink,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';

interface PublicFooterProps {
  onNavigate: (tab: any) => void;
}

export const PublicFooter: React.FC<PublicFooterProps> = ({ onNavigate }) => {
  const [campuses, setCampuses] = useState<any[]>([]);
  const { t, renderLocalText } = usePublicLanguage();

  useEffect(() => {
    fetch('/api/public/campuses')
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setCampuses(data.filter((c: any) => c.status === 'ACTIVE'));
        }
      })
      .catch(err => console.error('Failed to load campuses in footer:', err));
  }, []);

  return (
    <footer className="border-t border-[#C59B27]/30 bg-[#001730] text-slate-300">
      {/* Main Footer Banner */}
      <div className="bg-[#002244] py-8 border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 bg-gradient-to-r from-[#002244] via-[#003366] to-[#002244] p-6 rounded-2xl border border-[#C59B27]/40 shadow-2xl">
            <div className="space-y-1 text-center md:text-left">
              <h3 className="text-xl font-bold text-white font-serif flex items-center justify-center md:justify-start gap-2">
                <GraduationCap className="h-6 w-6 text-[#C59B27]" />
                {t('readyToStart', 'Ready to Start Your Future at OL-BRIGHT?')}
              </h3>
              <p className="text-sm text-slate-300">
                {t('joinAccredited', 'Join our accredited Degree, TVET, and Short-term IT programs in Dire Dawa or Nekemte.')}
              </p>
            </div>
            <button
              onClick={() => onNavigate('REGISTER_WEBAPP')}
              className="shrink-0 rounded-full bg-[#C59B27] px-6 py-3 text-xs font-black uppercase tracking-wider text-[#002244] transition-all hover:bg-yellow-400 hover:scale-105 shadow-lg flex items-center gap-2"
            >
              <span>{t('applyOnlineNow', 'Apply Online Now')}</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          
          {/* Column 1: College Intro & Identity */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <CollegeLogo size="md" showText={false} />
              <div>
                <span className="block text-lg font-black text-white font-serif">OL-BRIGHT</span>
                <span className="block text-[10px] font-bold text-[#C59B27] uppercase">{t('internationalCollege', 'International College')}</span>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              A premier international educational institution in Ethiopia dedicated to practical, technology-driven, and career-focused higher education.
            </p>
            <div className="flex items-center gap-2 rounded-lg bg-white/5 p-2.5 text-xs text-[#C59B27] border border-[#C59B27]/20">
              <Award className="h-5 w-5 shrink-0" />
              <span>{t('accreditedBadge', 'Fully Accredited by MoE & ETA Ethiopia')}</span>
            </div>
          </div>

          {/* Column 2: Campus Locations */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#C59B27] border-b border-white/10 pb-2">
              {t('ourCampuses', 'Our Campuses')}
            </h4>
            
            {campuses.length > 0 ? (
              campuses.map((campus: any) => (
                <div key={campus.id} className="space-y-1 text-xs pb-2">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#C59B27]" />
                    {renderLocalText(campus.name, campus.id)} Campus
                  </span>
                  <p className="text-slate-400 pl-5">
                    {renderLocalText(campus.address || campus.location, '')}
                  </p>
                  {campus.phone && (
                    <p className="text-slate-300 pl-5 flex items-center gap-1">
                      <Phone className="h-3 w-3 text-[#C59B27]" />
                      {campus.phone}
                    </p>
                  )}
                </div>
              ))
            ) : (
              <>
                {/* Dire Dawa Main */}
                <div className="space-y-1 text-xs">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#C59B27]" />
                    Dire Dawa Main Campus
                  </span>
                  <p className="text-slate-400 pl-5">Near Kebele 02 / City Center, Dire Dawa</p>
                  <p className="text-slate-300 pl-5 flex items-center gap-1">
                    <Phone className="h-3 w-3 text-[#C59B27]" />
                    +251 91 578 3741
                  </p>
                </div>

                {/* Nekemte Campus */}
                <div className="space-y-1 text-xs pt-2">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#C59B27]" />
                    Nekemte Campus
                  </span>
                  <p className="text-slate-400 pl-5">Nekemte Town, Oromia, Ethiopia</p>
                  <p className="text-slate-300 pl-5 flex items-center gap-1">
                    <Phone className="h-3 w-3 text-[#C59B27]" />
                    0911 29 78 81
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Column 3: Quick Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#C59B27] border-b border-white/10 pb-2">
              {t('navigation', 'Navigation')}
            </h4>
            <ul className="space-y-1.5 text-xs">
              {[
                { id: 'HOME', label: t('home', 'Home Page') },
                { id: 'ABOUT', label: t('aboutUs', 'About College') },
                { id: 'PROGRAMS', label: t('programs', 'Academic Programs') },
                { id: 'ADMISSIONS', label: t('admissions', 'Admissions & Apply') },
                { id: 'LIBRARY', label: t('library', 'Digital Library') },
                { id: 'NEWS', label: t('newsMedia', 'News & Events') },
                { id: 'CONTACT', label: t('contact', 'Contact Us') },
              ].map(link => (
                <li key={link.id}>
                  <button
                    onClick={() => onNavigate(link.id)}
                    className="hover:text-[#C59B27] transition-colors flex items-center gap-1.5"
                  >
                    <ChevronRight className="h-3 w-3 text-[#C59B27]" />
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Student & Certificate Verification Access */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#C59B27] border-b border-white/10 pb-2">
              {t('studentPortals', 'Student Portals')}
            </h4>
            <div className="space-y-2 text-xs">
              <button
                onClick={() => onNavigate('STUDENT_LOOKUP')}
                className="w-full rounded-lg bg-white/10 p-2.5 text-left font-bold text-white hover:bg-white/20 transition-all border border-white/10 flex items-center justify-between group"
              >
                <span>{t('studentPortal', 'Student Portal')}</span>
                <ChevronRight className="h-4 w-4 text-[#C59B27] group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => onNavigate('VERIFY_DOCUMENT')}
                className="w-full rounded-lg bg-[#C59B27]/20 p-2.5 text-left font-bold text-[#C59B27] hover:bg-[#C59B27]/30 transition-all border border-[#C59B27]/30 flex items-center justify-between group"
              >
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4" />
                  {t('verifyDocument', 'Verify Certificate')}
                </span>
                <ChevronRight className="h-4 w-4 text-[#C59B27] group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => onNavigate('REGISTER_WEBAPP')}
                className="w-full rounded-lg bg-[#002244] p-2.5 text-left font-bold text-slate-200 hover:text-white transition-all border border-slate-700 flex items-center justify-between group"
              >
                <span>{t('applyOnlineNow', 'Online Registration')}</span>
                <ChevronRight className="h-4 w-4 text-[#C59B27] group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

        </div>

        {/* Footer Bottom Bar */}
        <div className="mt-12 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>© {new Date().getFullYear()} OL-BRIGHT International College. {t('allRightsReserved', 'All Rights Reserved.')}</p>
          <div className="flex items-center gap-4">
            <button onClick={() => onNavigate('PRIVACY')} className="hover:text-white">{t('privacyPolicy', 'Privacy Policy')}</button>
            <span>•</span>
            <button onClick={() => onNavigate('CONTACT')} className="hover:text-white">{t('contactAdministration', 'Contact Administration')}</button>
          </div>
        </div>
      </div>
    </footer>
  );
};
