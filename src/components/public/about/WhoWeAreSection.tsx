import React from 'react';
import { BookOpen, Briefcase, Award, Heart, Eye, Target, Users, ArrowRight } from 'lucide-react';
import { INSTITUTIONAL_ASSETS } from '../../../assets/mediaConfig';

interface WhoWeAreSectionProps {
  settings?: any;
  onNavigate: (tab: any) => void;
}

function getText(val: any, fallback: string = ''): string {
  if (!val) return fallback;
  if (typeof val === 'string') return val;
  if (typeof val === 'object') {
    return val.en || val.am || val.om || fallback;
  }
  return String(val);
}

export const WhoWeAreSection: React.FC<WhoWeAreSectionProps> = ({ settings, onNavigate }) => {
  const whoWeAreText = getText(
    settings?.aboutUs,
    'OL-BRIGHT International College is a premier higher education institution in Ethiopia, dedicated to providing high-quality, technology-driven, and practical education. Established in Dire Dawa, Nekemte, and Harar, the college has grown into a recognized center of excellence for academic and professional occupational training.'
  );

  const visionText = getText(
    settings?.vision,
    'To be a premier international college and center of technology innovation in Ethiopia and East Africa, producing highly competitive professionals equipped with practical skills and ethical leadership.'
  );

  const missionText = getText(
    settings?.mission,
    'Empowering students through rigorous academic knowledge, practical hands-on TVET skills, technological competencies, and character development to meet current market demands.'
  );

  const pillars = [
    {
      title: 'EDUCATION',
      subtitle: 'Rigorous Degree Curricula',
      desc: 'Accredited bachelor degree programs designed to foster critical analytical thinking and research mastery.',
      icon: BookOpen,
    },
    {
      title: 'SKILLS',
      subtitle: 'Hands-on TVET Competencies',
      desc: 'Occupational Level 1–4 certificates in software engineering, networking, accounting, and management.',
      icon: Briefcase,
    },
    {
      title: 'OPPORTUNITY',
      subtitle: 'Industry Career Pathways',
      desc: 'Strong internship partnerships with regional industries, government agencies, and tech enterprises.',
      icon: Award,
    },
    {
      title: 'SERVICE',
      subtitle: 'Student-Centered Culture',
      desc: 'Dedicated registrar, academic counseling, and student support staff ensuring a transparent educational journey.',
      icon: Heart,
    },
  ];

  return (
    <div className="space-y-12">
      {/* WHO WE ARE */}
      <section className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-12 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#C59B27]">
              <span>WHO WE ARE</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-black font-serif text-[#002244] leading-tight">
              A Center of Educational Excellence Established across Regional Campuses
            </h2>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
              {whoWeAreText}
            </p>

            <p className="text-sm text-slate-600 leading-relaxed">
              Through modern computer labs, occupational workshops, and continuous student portal access, our graduates receive the knowledge and practical mastery required to immediate apply their competencies in national and international markets.
            </p>

            <div className="pt-2">
              <button
                onClick={() => onNavigate('REGISTER_WEBAPP')}
                className="rounded-xl bg-[#002244] hover:bg-[#003366] px-6 py-3 text-xs font-bold uppercase text-white transition-all shadow-md flex items-center gap-2 min-h-[44px]"
              >
                <span>JOIN OL-BRIGHT TODAY</span>
                <ArrowRight className="h-4 w-4 text-[#C59B27]" />
              </button>
            </div>
          </div>

          {/* Right Column: 4 Visual Pillar Cards */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {pillars.map((p, idx) => {
              const Icon = p.icon;
              return (
                <div 
                  key={idx}
                  className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 space-y-2.5 transition-all hover:border-[#C59B27] hover:shadow-md group"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#002244] text-[#C59B27] flex items-center justify-center font-bold shadow-sm group-hover:scale-110 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="block text-[10px] font-black uppercase text-[#C59B27] tracking-wider">
                    {p.title}
                  </span>
                  <h3 className="text-sm font-bold font-serif text-[#002244]">
                    {p.subtitle}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-normal">
                    {p.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PEOPLE CREATE GREAT COLLEGES */}
      <section className="rounded-3xl border border-slate-200 bg-gradient-to-br from-[#002244] to-[#001730] p-8 sm:p-12 text-white shadow-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 relative">
            <img 
              src={INSTITUTIONAL_ASSETS.aboutGrad} 
              alt="OL-BRIGHT Staff and Faculty" 
              className="rounded-2xl object-cover h-64 sm:h-80 w-full border border-[#C59B27]/40 shadow-lg"
            />
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#C59B27]">
              <Users className="w-4 h-4 text-[#C59B27]" />
              <span>INSTITUTIONAL PHILOSOPHY</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black font-serif text-white">
              "People Create Great Colleges"
            </h2>

            <p className="text-sm text-slate-200 leading-relaxed font-normal">
              Great institutions are not built by buildings alone, but through the dedicated people who teach, mentor students, manage academic records, provide financial services, coordinate operations, and serve students with unwavering integrity.
            </p>

            <p className="text-sm text-slate-300 leading-relaxed font-normal">
              Every instructor, registrar officer, campus coordinator, and administrator at OL-BRIGHT takes ownership of student outcomes to deliver world-class educational experiences.
            </p>
          </div>
        </div>
      </section>

      {/* VISION & MISSION CARDS */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 space-y-4 shadow-sm hover:border-[#C59B27] transition-all">
          <div className="w-12 h-12 rounded-xl bg-[#002244]/10 text-[#002244] flex items-center justify-center">
            <Eye className="h-6 w-6 text-[#002244]" />
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#C59B27]">
            OUR FUTURE DESTINATION
          </span>
          <h3 className="text-xl font-bold font-serif text-[#002244]">Our Institutional Vision</h3>
          <p className="text-sm text-slate-600 leading-relaxed font-normal">
            "{visionText}"
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 space-y-4 shadow-sm hover:border-[#C59B27] transition-all">
          <div className="w-12 h-12 rounded-xl bg-[#002244]/10 text-[#002244] flex items-center justify-center">
            <Target className="h-6 w-6 text-[#002244]" />
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#C59B27]">
            OUR CORE PURPOSE
          </span>
          <h3 className="text-xl font-bold font-serif text-[#002244]">Our Institutional Mission</h3>
          <p className="text-sm text-slate-600 leading-relaxed font-normal">
            "{missionText}"
          </p>
        </div>
      </section>
    </div>
  );
};
