import React, { useState, useEffect } from 'react';
import { usePublicLanguage } from '../../lib/publicLanguage';
import { renderText } from '../../lib/api';
import { ArrowRight, Phone, MessageSquare, Sparkles, GraduationCap } from 'lucide-react';

interface MobileFloatingActionsProps {
  activeTab: string;
  onNavigate: (tab: any) => void;
}

export const MobileFloatingActions: React.FC<MobileFloatingActionsProps> = ({ activeTab, onNavigate }) => {
  const { t } = usePublicLanguage();
  const [showContactMenu, setShowContactMenu] = useState(false);
  const [campuses, setCampuses] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/public/campuses')
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setCampuses(data.filter((c: any) => c.status === 'ACTIVE'));
        }
      })
      .catch(err => console.error('Failed to load campuses in floating actions:', err));
  }, []);

  const defaultCampuses = [
    { id: 'dire_dawa', name: 'Dire Dawa', phone: '+251 91 578 3741' },
    { id: 'nekemte', name: 'Nekemte', phone: '0911 29 78 81' }
  ];

  const displayedCampuses = campuses.length > 0 ? campuses : defaultCampuses;
  const primaryPhone = displayedCampuses[0]?.phone?.replace(/\D/g, '') || '251915783741';

  // Hide on registration screen or non-public tabs so it doesn't obstruct form submission
  const isPublicRoute = [
    'HOME',
    'ABOUT',
    'PROGRAMS',
    'ADMISSIONS',
    'STUDENT_LOOKUP',
    'LIBRARY',
    'NEWS',
    'CONTACT',
    'VERIFY_DOCUMENT',
    'PRIVACY'
  ].includes(activeTab);

  if (!isPublicRoute) return null;

  return (
    <>
      {/* PART E: FLOATING MOBILE CONTACT BUTTON */}
      <div className="block sm:hidden fixed bottom-16 right-4 z-40">
        {showContactMenu && (
          <div className="mb-2 flex flex-col gap-2 animate-in fade-in slide-in-from-bottom-2 duration-200">
            <a
              href={`https://wa.me/${primaryPhone.startsWith('0') ? '251' + primaryPhone.substring(1) : primaryPhone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-2 rounded-full bg-emerald-600 text-white font-bold text-xs shadow-xl border border-emerald-400/30"
            >
              <MessageSquare className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>
            {displayedCampuses.map(campus => {
              const cleanPhone = campus.phone ? campus.phone.replace(/\s+/g, '') : '';
              const campusName = renderText(campus.name, campus.id);
              return (
                <a
                  key={campus.id}
                  href={`tel:${cleanPhone}`}
                  className="flex items-center gap-2 px-3 py-2 rounded-full bg-[#002244] text-[#C59B27] font-bold text-xs shadow-xl border border-[#C59B27]/40"
                >
                  <Phone className="w-4 h-4" />
                  <span>{campusName} ({campus.phone})</span>
                </a>
              );
            })}
          </div>
        )}

        <button
          onClick={() => setShowContactMenu(!showContactMenu)}
          aria-label="Campus Contact Options"
          className="w-12 h-12 rounded-full bg-[#002244] text-[#C59B27] border-2 border-[#C59B27] shadow-2xl flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
        >
          <Phone className="w-5 h-5" />
        </button>
      </div>

      {/* PART C: MOBILE STICKY APPLY NOW BUTTON */}
      <div className="block sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#001730]/95 backdrop-blur-md border-t border-[#C59B27]/40 p-2.5 shadow-2xl">
        <button
          onClick={() => onNavigate('REGISTER_WEBAPP')}
          className="w-full min-h-[44px] bg-[#C59B27] hover:bg-[#b08820] active:scale-[0.98] text-[#002244] font-black uppercase tracking-wider rounded-xl px-4 py-3 flex items-center justify-center gap-2 shadow-lg transition-all text-sm"
        >
          <GraduationCap className="w-5 h-5 text-[#002244]" />
          <span>{t('applyNow', 'APPLY NOW')}</span>
          <ArrowRight className="w-4 h-4 text-[#002244]" />
        </button>
      </div>
    </>
  );
};
