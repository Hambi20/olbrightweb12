import React from 'react';
import { 
  FileText, 
  CheckCircle, 
  Clock, 
  Building2, 
  User, 
  Award, 
  GraduationCap, 
  ArrowRight, 
  ShieldCheck, 
  Sparkles
} from 'lucide-react';

interface AdmissionsPageProps {
  onNavigate: (tab: any) => void;
}

export const AdmissionsPage: React.FC<AdmissionsPageProps> = ({ onNavigate }) => {
  const steps = [
    {
      num: '01',
      title: 'Fill Online Application',
      desc: 'Complete the digital application form via our WebApp or Telegram portal. Select your campus, program, and study level.',
    },
    {
      num: '02',
      title: 'Submit Required Documents',
      desc: 'Upload or bring your Grade 10/12 transcripts, national ID/passport, and recent passport photos to the registrar.',
    },
    {
      num: '03',
      title: 'Fee & Qualification Review',
      desc: 'The admissions committee validates your academic eligibility and calculates tuition fees including referral discounts.',
    },
    {
      num: '04',
      title: 'Approval & Student ID Generation',
      desc: 'Upon approval, your official Student ID (e.g., OLB-DD-2026-001) is issued and your financial ledger is initialized.',
    },
  ];

  const criteria = [
    {
      level: 'Undergraduate Degree',
      requirement: 'Grade 12 completion with qualifying Ministry of Education entrance points for higher private institutions.',
      badge: 'Degree Level',
    },
    {
      level: 'TVET Diploma (Level 1–4)',
      requirement: 'Grade 10 or Grade 12 completion matching Ethiopian Ministry of Education vocational criteria.',
      badge: 'TVET Level',
    },
    {
      level: 'Short-Term Certificate Courses',
      requirement: 'Open to all students, working professionals, and individuals seeking targeted skill upgrades.',
      badge: 'Open Intake',
    },
  ];

  const documents = [
    'Grade 10 and Grade 12 Ethiopian National Exam Certificates / Transcripts',
    'Official school leaving transcripts (Grade 9–12)',
    'Valid Government ID card, Kebele ID, or Passport copy',
    'Three recent passport-size photographs',
    'Bank payment receipt for registration fee (where applicable)',
  ];

  return (
    <div className="space-y-12 pb-12 bg-[#F8FAFC]">
      
      {/* HEADER BANNER */}
      <section className="relative overflow-hidden rounded-2xl bg-[#002244] border-b-4 border-[#C59B27] p-8 sm:p-14 text-white shadow-xl">
        <div className="relative z-10 space-y-4 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded bg-[#C59B27] px-3 py-1 text-[10px] font-black uppercase text-[#002244]">
            <Sparkles className="h-3.5 w-3.5 text-[#002244]" />
            Admissions Session 2026/27
          </div>
          <h1 className="text-3xl sm:text-5xl font-black font-serif">
            Join OL-BRIGHT International College
          </h1>
          <p className="text-sm sm:text-base text-slate-200 font-normal leading-relaxed">
            Simple step-by-step online registration, automatic fee calculation, and rapid admission letter processing.
          </p>
        </div>
      </section>

      {/* ADMISSION CRITERIA TABLE */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-12 space-y-6 shadow-sm">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#C59B27]">
              Eligibility Criteria
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-[#002244]">Program Admission Requirements</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {criteria.map((item, idx) => (
              <div 
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50 p-6 space-y-4 shadow-sm flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <span className="inline-block rounded bg-amber-100 border border-amber-200 px-2.5 py-0.5 text-[10px] font-bold text-amber-900 uppercase">
                    {item.badge}
                  </span>
                  <h3 className="text-base font-bold text-[#002244] font-serif">{item.level}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.requirement}
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => onNavigate('REGISTER_WEBAPP')}
                    className="w-full rounded-md bg-[#002244] hover:bg-[#003366] py-2 text-xs font-bold text-white transition-colors flex items-center justify-center gap-2"
                  >
                    <span>Apply for {item.level}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STEP BY STEP PROCESS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-[#C59B27]">
            How to Apply
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-[#002244]">4 Simple Steps to Enrolment</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, idx) => (
            <div 
              key={idx}
              className="rounded-xl border border-slate-200 bg-white p-6 space-y-3 shadow-sm relative overflow-hidden"
            >
              <div className="text-2xl font-black font-serif text-[#C59B27]">
                {step.num}
              </div>
              <h3 className="text-sm font-bold text-[#002244]">{step.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* REQUIRED DOCUMENTS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-12 shadow-sm grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <span className="text-xs font-bold uppercase tracking-widest text-[#C59B27]">
              Documentation Checklist
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-[#002244]">
              Documents Needed for Enrolment
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              You can upload digital copies during online registration, or bring original documents to our Dire Dawa or Nekemte registrar offices.
            </p>

            <div className="space-y-3 pt-2">
              {documents.map((doc, idx) => (
                <div key={idx} className="flex items-start gap-3 text-xs text-slate-700">
                  <CheckCircle className="h-4 w-4 text-[#C59B27] shrink-0 mt-0.5" />
                  <span>{doc}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#002244] p-8 text-white space-y-6 shadow-xl border-b-4 border-[#C59B27] text-center">
            <ShieldCheck className="mx-auto h-12 w-12 text-[#C59B27]" />
            <h3 className="text-xl font-bold font-serif">Instant Online Application</h3>
            <p className="text-xs text-slate-300 leading-relaxed font-normal">
              Skip physical queues. Apply online right now using our web application tool. Calculate your exact fees, claim referral discounts, and receive an instant application tracking number.
            </p>
            <button
              onClick={() => onNavigate('REGISTER_WEBAPP')}
              className="w-full rounded-md bg-[#C59B27] hover:bg-amber-400 text-[#002244] py-3 text-xs font-black uppercase tracking-wider transition-all shadow-md"
            >
              Launch Application Portal
            </button>
          </div>
        </div>
      </section>

    </div>
  );
};
