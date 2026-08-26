import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  BookOpen, 
  Award, 
  Users, 
  Newspaper, 
  UserCheck, 
  ShieldCheck, 
  Phone, 
  ArrowRight,
  Sparkles,
  MapPin,
  Clock,
  Laptop,
  Briefcase
} from 'lucide-react';
import { AboutHero } from './about/AboutHero';
import { WhoWeAreSection } from './about/WhoWeAreSection';
import { OlBrightWaySection } from './about/OlBrightWaySection';
import { StudentJourneySection } from './about/StudentJourneySection';
import { HandbookSection } from './about/HandbookSection';
import { ImageWithFallback } from './ImageWithFallback';
import { renderText } from '../../lib/api';

interface AboutPageProps {
  onNavigate: (tab: any) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const [settings, setSettings] = useState<any>(null);
  const [campuses, setCampuses] = useState<any[]>([]);
  const [news, setNews] = useState<any[]>([]);
  const [loadingCampuses, setLoadingCampuses] = useState<boolean>(true);

  useEffect(() => {
    // 1. Fetch live settings
    fetch('/api/public/settings')
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data) setSettings(data);
      })
      .catch(err => console.error('Failed to load settings:', err));

    // 2. Fetch live campuses
    fetch('/api/public/campuses')
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        if (Array.isArray(data)) setCampuses(data);
        setLoadingCampuses(false);
      })
      .catch(err => {
        console.error('Failed to load campuses:', err);
        setLoadingCampuses(false);
      });

    // 3. Fetch latest news
    fetch('/api/public/news')
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        if (Array.isArray(data)) setNews(data.slice(0, 3));
      })
      .catch(err => console.error('Failed to load news:', err));
  }, []);

  return (
    <div className="space-y-12 pb-16 bg-[#F8FAFC]">
      {/* 1. HERO SECTION */}
      <AboutHero onNavigate={onNavigate} />

      {/* 2. WHO WE ARE & PEOPLE CREATE GREAT COLLEGES */}
      <WhoWeAreSection settings={settings} onNavigate={onNavigate} />

      {/* 3. THE OL-BRIGHT WAY (7 OFFICIAL STANDARDS) */}
      <div id="the-olbright-way">
        <OlBrightWaySection />
      </div>

      {/* 4. THE OL-BRIGHT STUDENT JOURNEY */}
      <StudentJourneySection onNavigate={onNavigate} />

      {/* 5. PROGRAMS PREVIEW */}
      <section className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-12 shadow-sm space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#C59B27]">
              ACADEMIC OFFERINGS
            </span>
            <h2 className="text-2xl sm:text-3xl font-black font-serif text-[#002244]">
              Accredited Curricula & TVET Diplomas
            </h2>
          </div>
          <button
            onClick={() => onNavigate('PROGRAMS')}
            className="rounded-xl bg-[#002244] hover:bg-[#003366] text-white py-3 px-5 text-xs font-bold uppercase transition-all flex items-center gap-2 shrink-0 min-h-[44px]"
          >
            <span>VIEW ALL PROGRAMS</span>
            <ArrowRight className="w-4 h-4 text-[#C59B27]" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 space-y-4 hover:border-[#C59B27] transition-all">
            <div className="w-10 h-10 rounded-xl bg-[#002244] text-[#C59B27] flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold font-serif text-[#002244]">Bachelor Degree Programs</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Undergraduate degree tracks in Computer Science, Accounting & Finance, Business Administration, and Management.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 space-y-4 hover:border-[#C59B27] transition-all">
            <div className="w-10 h-10 rounded-xl bg-[#002244] text-[#C59B27] flex items-center justify-center">
              <Briefcase className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold font-serif text-[#002244]">TVET Level 1–4 Diplomas</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Occupational diplomas in Hardware & Networking, Web & Database Development, Marketing, and Accounting.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 space-y-4 hover:border-[#C59B27] transition-all">
            <div className="w-10 h-10 rounded-xl bg-[#002244] text-[#C59B27] flex items-center justify-center">
              <Laptop className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold font-serif text-[#002244]">Short-Term Certificates</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Intensive certificate courses in Python programming, Graphics & Video editing, Digital Marketing, and Computer Maintenance.
            </p>
          </div>
        </div>
      </section>

      {/* 6. CAMPUSES */}
      <section className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-12 shadow-sm space-y-8">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-[#C59B27]">
            REGIONAL LEARNING HUBS
          </span>
          <h2 className="text-2xl sm:text-3xl font-black font-serif text-[#002244]">
            OL-BRIGHT Campus Locations
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Delivering practical academic and occupational training across Dire Dawa, Nekemte, and Harar campuses.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {campuses.length > 0 ? (
            campuses.map((campus) => {
              const name = renderText(campus.name, campus.id);
              const location = renderText(campus.location || campus.address, 'Ethiopia');
              return (
                <div 
                  key={campus.id}
                  className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 space-y-4 hover:border-[#C59B27] hover:shadow-md transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#002244] text-[#C59B27] flex items-center justify-center font-bold">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold font-serif text-[#002244]">{name}</h3>
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#C59B27]" />
                        <span>{location}</span>
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    Equipped with modern computer hardware labs, practical TVET workshop facilities, and student administrative services.
                  </p>

                  <button
                    onClick={() => onNavigate('REGISTER_WEBAPP')}
                    className="w-full rounded-xl bg-[#002244] hover:bg-[#003366] text-white py-2.5 px-4 text-xs font-bold transition-all flex items-center justify-center gap-2 min-h-[40px]"
                  >
                    <span>APPLY TO {name.toUpperCase()}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#C59B27]" />
                  </button>
                </div>
              );
            })
          ) : (
            <>
              {['Dire Dawa Main Campus', 'Nekemte Campus', 'Harar Campus'].map((cName, idx) => (
                <div key={idx} className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#002244] text-[#C59B27] flex items-center justify-center font-bold">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold font-serif text-[#002244]">{cName}</h3>
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#C59B27]" />
                        <span>Ethiopia</span>
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Equipped with computer labs, practical workshops, and student administration services.
                  </p>
                </div>
              ))}
            </>
          )}
        </div>
      </section>

      {/* 7. STUDENT SERVICES & PORTAL ACCESS */}
      <section className="rounded-3xl border border-slate-200 bg-[#002244] p-8 sm:p-12 text-white shadow-xl space-y-8">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-[#C59B27]">
            DIGITAL STUDENT INFRASTRUCTURE
          </span>
          <h2 className="text-2xl sm:text-3xl font-black font-serif text-white">
            Student Services & Verifications
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Access your approved course grades, official student portal, application status, and document verification.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() => onNavigate('STUDENT_LOOKUP')}
            className="rounded-2xl border border-[#C59B27]/40 bg-[#001730] p-6 text-left space-y-3 hover:border-[#C59B27] transition-all group min-h-[44px]"
          >
            <UserCheck className="w-6 h-6 text-[#C59B27]" />
            <h3 className="text-sm font-bold font-serif text-white group-hover:text-[#C59B27] transition-colors">
              Student Portal Access
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Check GPA, approved course results, semester status, and student ID.
            </p>
          </button>

          <button
            onClick={() => onNavigate('REGISTER_WEBAPP')}
            className="rounded-2xl border border-[#C59B27]/40 bg-[#001730] p-6 text-left space-y-3 hover:border-[#C59B27] transition-all group min-h-[44px]"
          >
            <Sparkles className="w-6 h-6 text-[#C59B27]" />
            <h3 className="text-sm font-bold font-serif text-white group-hover:text-[#C59B27] transition-colors">
              Check Application Status
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Lookup registration status, entrance results, and payment verification.
            </p>
          </button>

          <button
            onClick={() => onNavigate('VERIFY_DOCUMENT')}
            className="rounded-2xl border border-[#C59B27]/40 bg-[#001730] p-6 text-left space-y-3 hover:border-[#C59B27] transition-all group min-h-[44px]"
          >
            <ShieldCheck className="w-6 h-6 text-[#C59B27]" />
            <h3 className="text-sm font-bold font-serif text-white group-hover:text-[#C59B27] transition-colors">
              Certificate Verification
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Verify official transcripts, degree diplomas, and QR certificates.
            </p>
          </button>

          <button
            onClick={() => onNavigate('LIBRARY')}
            className="rounded-2xl border border-[#C59B27]/40 bg-[#001730] p-6 text-left space-y-3 hover:border-[#C59B27] transition-all group min-h-[44px]"
          >
            <BookOpen className="w-6 h-6 text-[#C59B27]" />
            <h3 className="text-sm font-bold font-serif text-white group-hover:text-[#C59B27] transition-colors">
              Digital Library Portal
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Access digital textbooks, lecture notes, and research resources.
            </p>
          </button>
        </div>
      </section>

      {/* 8. HANDBOOK SUMMARY */}
      <HandbookSection />
    </div>
  );
};
