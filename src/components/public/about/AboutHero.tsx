import React from 'react';
import { ArrowRight, BookOpen, GraduationCap, UserCheck, ShieldCheck } from 'lucide-react';
import { ImageWithFallback } from '../ImageWithFallback';
import { INSTITUTIONAL_ASSETS } from '../../../assets/mediaConfig';

interface AboutHeroProps {
  onNavigate: (tab: any) => void;
}

export const AboutHero: React.FC<AboutHeroProps> = ({ onNavigate }) => {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#002244] via-[#001730] to-slate-950 border-b-4 border-[#C59B27] text-white shadow-2xl p-6 sm:p-12 lg:p-16">
      {/* Background Decorative Pattern */}
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#C59B27_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Column: Typography & CTAs */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#C59B27]/20 border border-[#C59B27]/50 px-3.5 py-1 text-xs font-black uppercase text-[#C59B27] tracking-wider">
            <GraduationCap className="w-4 h-4 text-[#C59B27]" />
            <span>INSTITUTIONAL IDENTITY</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black font-serif leading-tight text-white tracking-tight">
            OL-BRIGHT <br />
            <span className="text-[#C59B27]">INTERNATIONAL COLLEGE</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-200 font-medium leading-relaxed max-w-2xl">
            "Building People. Building Excellence. Building the Future."
          </p>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
            Established as a premier higher education center in Dire Dawa, Nekemte, and Harar, OL-BRIGHT empowers students through rigorous degree curricula, accredited TVET occupational diplomas, and practical IT training.
          </p>

          {/* Action CTAs */}
          <div className="pt-2 flex flex-wrap gap-3.5 items-center">
            <button
              onClick={() => onNavigate('PROGRAMS')}
              className="rounded-xl bg-[#C59B27] hover:bg-[#b08920] px-6 py-3.5 text-xs sm:text-sm font-black uppercase text-[#002244] transition-all shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 flex items-center gap-2 min-h-[44px]"
            >
              <BookOpen className="w-4 h-4 text-[#002244]" />
              <span>EXPLORE PROGRAMS</span>
              <ArrowRight className="w-4 h-4 text-[#002244]" />
            </button>

            <button
              onClick={() => onNavigate('REGISTER_WEBAPP')}
              className="rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 px-6 py-3.5 text-xs sm:text-sm font-bold uppercase text-white transition-all hover:scale-105 active:scale-95 flex items-center gap-2 min-h-[44px]"
            >
              <span>APPLY NOW</span>
            </button>

            <button
              onClick={() => onNavigate('STUDENT_LOOKUP')}
              className="rounded-xl bg-[#001730] hover:bg-[#002244] border border-[#C59B27]/40 px-5 py-3.5 text-xs sm:text-sm font-bold uppercase text-[#C59B27] transition-all flex items-center gap-2 min-h-[44px]"
            >
              <UserCheck className="w-4 h-4 text-[#C59B27]" />
              <span>STUDENT PORTAL</span>
            </button>
          </div>
        </div>

        {/* Right Column: Institutional Image Card */}
        <div className="lg:col-span-5 relative">
          <div className="relative rounded-2xl overflow-hidden border-2 border-[#C59B27]/40 shadow-2xl group">
            <ImageWithFallback 
              src={INSTITUTIONAL_ASSETS.mediaCenterBanner}
              category="graduation"
              alt="OL-BRIGHT Commencement Ceremony"
              className="w-full h-72 sm:h-80 lg:h-96 object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#002244]/90 via-transparent to-transparent flex flex-col justify-end p-6">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#C59B27]">
                COMMENCEMENT COHORT
              </span>
              <h3 className="text-lg font-serif font-bold text-white">
                Preparing Competitive Graduates for Global Opportunities
              </h3>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
