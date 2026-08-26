import React, { useState } from 'react';
import { 
  Users, 
  ShieldCheck, 
  CheckCircle2, 
  HeartHandshake, 
  Trophy, 
  TrendingUp, 
  Building2,
  Sparkles
} from 'lucide-react';

export const OlBrightWaySection: React.FC = () => {
  const [activeStandard, setActiveStandard] = useState<number>(0);

  const standards = [
    {
      num: '01',
      title: 'STUDENTS FIRST',
      tagline: 'Every decision serves student success',
      desc: 'Students are the reason OL-BRIGHT exists. From academic instruction to registration and portal services, we prioritize student growth, safety, and academic mastery in everything we do.',
      icon: Users,
    },
    {
      num: '02',
      title: 'INTEGRITY ALWAYS',
      tagline: 'Transparency in grading and conduct',
      desc: 'Honesty, academic rigor, and transparent grading define our institution. We enforce strict anti-cheating policies, authentic transcript verification, and ethical administrative standards.',
      icon: ShieldCheck,
    },
    {
      num: '03',
      title: 'OWN THE OUTCOME',
      tagline: 'Accountability for results',
      desc: 'Every faculty member, registrar officer, and student takes personal responsibility for their role and performance, resolving challenges proactively without making excuses.',
      icon: CheckCircle2,
    },
    {
      num: '04',
      title: 'RESPECT EVERYONE',
      tagline: 'Dignity, diversity, and empathy',
      desc: 'We foster an inclusive campus community where diversity of thought, background, and perspective is respected across Dire Dawa, Nekemte, Harar, and distance learning modules.',
      icon: HeartHandshake,
    },
    {
      num: '05',
      title: 'DELIVER RESULTS',
      tagline: 'Practical competence and mastery',
      desc: 'Education is measured by real skills and career readiness. We ensure our graduates possess hands-on technical competencies that empower them to thrive in modern industries.',
      icon: Trophy,
    },
    {
      num: '06',
      title: 'KEEP IMPROVING',
      tagline: 'Continuous innovation and learning',
      desc: 'We continuously upgrade our computer software labs, curriculum frameworks, LMS portals, and institutional processes to remain at the cutting edge of higher education.',
      icon: TrendingUp,
    },
    {
      num: '07',
      title: 'ONE OL-BRIGHT',
      tagline: 'Unity of purpose across all campuses',
      desc: 'Across all academic faculties, administrative departments, and campus locations, we operate as one united institution driven by shared values and singular excellence.',
      icon: Building2,
    },
  ];

  return (
    <section className="rounded-3xl border-2 border-[#C59B27]/40 bg-gradient-to-br from-[#002244] via-[#001730] to-slate-950 p-8 sm:p-12 text-white shadow-2xl relative overflow-hidden">
      {/* Subtle Glow Element */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#C59B27]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 space-y-10">
        {/* Section Header */}
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#C59B27]/20 border border-[#C59B27]/50 text-[#C59B27] font-black uppercase tracking-wider text-xs">
            <Sparkles className="w-3.5 h-3.5 text-[#C59B27]" />
            <span>THE OL-BRIGHT WAY</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black font-serif text-white">
            ONE COLLEGE. ONE STANDARD. ONE CULTURE.
          </h2>

          <p className="text-xs sm:text-sm text-slate-300 font-normal leading-relaxed">
            Our seven official standards define how we teach, support students, manage records, and continuously elevate educational excellence.
          </p>
        </div>

        {/* Standard Selector Bar (Desktop / Tablet) */}
        <div className="hidden lg:flex items-center justify-between relative py-4">
          {/* Connecting Line */}
          <div className="absolute top-1/2 left-4 right-4 h-1 bg-[#C59B27]/30 -translate-y-1/2 z-0" />

          {standards.map((s, idx) => {
            const isSelected = activeStandard === idx;
            const Icon = s.icon;
            return (
              <button
                key={s.num}
                onClick={() => setActiveStandard(idx)}
                className={`relative z-10 flex flex-col items-center gap-2 group transition-all min-h-[44px] min-w-[44px]`}
              >
                <div 
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black transition-all shadow-lg ${
                    isSelected
                      ? 'bg-[#C59B27] text-[#002244] scale-110 ring-4 ring-[#C59B27]/40'
                      : 'bg-[#002244] text-[#C59B27] border border-[#C59B27]/40 hover:bg-[#003366]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className={`text-[11px] font-black tracking-wider transition-colors ${
                  isSelected ? 'text-[#C59B27]' : 'text-slate-400 group-hover:text-white'
                }`}>
                  {s.num}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Standard Display Detail Card (Desktop) */}
        <div className="hidden lg:block rounded-2xl border border-[#C59B27]/40 bg-[#001730]/90 p-8 shadow-xl backdrop-blur-sm">
          <div className="grid grid-cols-12 gap-8 items-center">
            <div className="col-span-3 flex flex-col items-center text-center space-y-3 border-r border-slate-800 pr-6">
              <span className="text-4xl font-black font-mono text-[#C59B27]">
                {standards[activeStandard].num}
              </span>
              <div className="w-16 h-16 rounded-2xl bg-[#002244] border border-[#C59B27]/50 flex items-center justify-center text-[#C59B27]">
                {React.createElement(standards[activeStandard].icon, { className: "w-8 h-8" })}
              </div>
              <h3 className="text-lg font-black font-serif text-white tracking-wider">
                {standards[activeStandard].title}
              </h3>
            </div>

            <div className="col-span-9 space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-[#C59B27]">
                {standards[activeStandard].tagline}
              </span>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-normal">
                {standards[activeStandard].desc}
              </p>
            </div>
          </div>
        </div>

        {/* Mobile / Tablet Responsive Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:hidden gap-4">
          {standards.map((s) => {
            const Icon = s.icon;
            return (
              <div 
                key={s.num}
                className="rounded-2xl border border-[#C59B27]/30 bg-[#001730]/80 p-5 space-y-3 shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#002244] border border-[#C59B27]/50 flex items-center justify-center text-[#C59B27]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono font-bold text-[#C59B27]">STANDARD {s.num}</span>
                      <h3 className="text-sm font-black font-serif text-white uppercase">{s.title}</h3>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-[#C59B27] font-bold uppercase tracking-wider">
                  {s.tagline}
                </p>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {s.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
