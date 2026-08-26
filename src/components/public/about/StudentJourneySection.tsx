import React from 'react';
import { 
  Compass, 
  FileText, 
  UserCheck, 
  BookOpen, 
  TrendingUp, 
  GraduationCap, 
  Award,
  ArrowRight
} from 'lucide-react';

interface StudentJourneySectionProps {
  onNavigate: (tab: any) => void;
}

export const StudentJourneySection: React.FC<StudentJourneySectionProps> = ({ onNavigate }) => {
  const steps = [
    {
      stage: '01',
      title: 'DISCOVER',
      subtitle: 'Explore Programs',
      desc: 'Browse degree offerings, accredited TVET occupational diplomas, and IT certification tracks.',
      icon: Compass,
      actionTab: 'PROGRAMS',
      actionText: 'View Programs'
    },
    {
      stage: '02',
      title: 'APPLY',
      subtitle: 'Submit Application',
      desc: 'Apply online or via Telegram WebApp with Grade 12 results and preferred study shift.',
      icon: FileText,
      actionTab: 'REGISTER_WEBAPP',
      actionText: 'Apply Now'
    },
    {
      stage: '03',
      title: 'REGISTER',
      subtitle: 'Verification & ID',
      desc: 'Upload payment receipt, undergo entrance verification, and receive official student ID.',
      icon: UserCheck,
      actionTab: 'REGISTER_WEBAPP',
      actionText: 'Check Status'
    },
    {
      stage: '04',
      title: 'LEARN',
      subtitle: 'Practical Mastery',
      desc: 'Engage in hands-on computer labs, academic lectures, and TVET occupational workshops.',
      icon: BookOpen,
      actionTab: 'PROGRAMS',
      actionText: 'Curriculum'
    },
    {
      stage: '05',
      title: 'GROW',
      subtitle: 'Student Portal Access',
      desc: 'Track GPA, approved course grades, semester schedules, and digital library resources.',
      icon: TrendingUp,
      actionTab: 'STUDENT_LOOKUP',
      actionText: 'Student Portal'
    },
    {
      stage: '06',
      title: 'GRADUATE',
      subtitle: 'Commencement',
      desc: 'Earn authentic transcripts, degree diplomas, and official QR-verified certificates.',
      icon: GraduationCap,
      actionTab: 'VERIFY_DOCUMENT',
      actionText: 'Verify Record'
    },
    {
      stage: '07',
      title: 'CONTRIBUTE',
      subtitle: 'Career Success',
      desc: 'Apply practical skills in regional industries, tech firms, and public service leadership.',
      icon: Award,
      actionTab: 'CONTACT',
      actionText: 'Alumni Network'
    },
  ];

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-12 shadow-sm space-y-8">
      {/* Header */}
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-widest text-[#C59B27]">
          EDUCATIONAL LIFECYCLE
        </span>
        <h2 className="text-2xl sm:text-4xl font-black font-serif text-[#002244]">
          THE OL-BRIGHT STUDENT JOURNEY
        </h2>
        <p className="text-sm text-slate-600 font-normal leading-relaxed">
          From initial inquiry to graduation and career contribution, every stage of your educational experience is guided by structured excellence and transparent student portal access.
        </p>
      </div>

      {/* Horizontal Connected Journey Flow (Desktop) */}
      <div className="hidden xl:grid grid-cols-7 gap-3 relative py-4">
        {steps.map((s, idx) => {
          const Icon = s.icon;
          return (
            <div 
              key={idx}
              className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 flex flex-col justify-between space-y-3 hover:border-[#C59B27] hover:bg-white hover:shadow-lg transition-all group"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-[#C59B27] bg-[#C59B27]/10 px-2 py-0.5 rounded">
                    STAGE {s.stage}
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-[#002244] text-[#C59B27] flex items-center justify-center font-bold">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>

                <h3 className="text-xs font-black font-serif text-[#002244] uppercase tracking-wider">
                  {s.title}
                </h3>
                <span className="block text-[11px] font-bold text-slate-700">
                  {s.subtitle}
                </span>

                <p className="text-[11px] text-slate-500 leading-snug">
                  {s.desc}
                </p>
              </div>

              <button
                onClick={() => onNavigate(s.actionTab)}
                className="w-full rounded-lg bg-[#002244]/5 hover:bg-[#002244] text-[#002244] hover:text-white py-1.5 px-2 text-[10px] font-bold transition-all flex items-center justify-center gap-1 mt-2 min-h-[36px]"
              >
                <span>{s.actionText}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Responsive Cards Grid (Mobile / Tablet) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:hidden gap-4">
        {steps.map((s, idx) => {
          const Icon = s.icon;
          return (
            <div 
              key={idx}
              className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 space-y-3 hover:border-[#C59B27] transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#002244] text-[#C59B27] flex items-center justify-center font-bold shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold text-[#C59B27]">STAGE {s.stage}</span>
                  <h3 className="text-sm font-black font-serif text-[#002244] uppercase">{s.title}</h3>
                </div>
              </div>

              <p className="text-xs font-bold text-slate-800">
                {s.subtitle}
              </p>

              <p className="text-xs text-slate-600 leading-relaxed">
                {s.desc}
              </p>

              <button
                onClick={() => onNavigate(s.actionTab)}
                className="rounded-lg bg-[#002244] hover:bg-[#003366] text-white py-2 px-3 text-xs font-bold transition-all flex items-center gap-2 min-h-[40px]"
              >
                <span>{s.actionText}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C59B27]" />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
};
