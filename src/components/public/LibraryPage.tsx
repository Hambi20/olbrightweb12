import React from 'react';
import { 
  Library, 
  BookOpen, 
  Laptop, 
  CheckCircle, 
  ExternalLink, 
  Clock
} from 'lucide-react';

interface LibraryPageProps {
  onNavigate: (tab: any) => void;
}

export const LibraryPage: React.FC<LibraryPageProps> = ({ onNavigate }) => {
  const physicalItems = [
    'Comprehensive collection of textbooks for Degree & TVET programs',
    'Industry-specific magazines, ICT hardware manuals, and business journals',
    'Reference materials including encyclopedias, dictionaries, and research publications',
    'Quiet reading rooms and collaborative study tables at Dire Dawa & Nekemte campuses',
  ];

  const digitalItems = [
    '24/7 access to international academic journals and e-book repositories',
    'High-speed Wi-Fi internet access across campus library reading zones',
    'Digital learning management system (LMS) lecture notes and PDF downloads',
    'Online student catalog lookup for book reservation and renewal',
  ];

  return (
    <div className="space-y-12 pb-12 bg-[#F8FAFC]">
      
      {/* HEADER BANNER */}
      <section className="relative overflow-hidden rounded-2xl bg-[#002244] border-b-4 border-[#C59B27] p-8 sm:p-14 text-white shadow-xl">
        <div className="relative z-10 space-y-4 max-w-3xl">
          <span className="inline-block rounded bg-[#C59B27] px-3 py-1 text-[10px] font-black uppercase text-[#002244]">
            Learning Resource Center
          </span>
          <h1 className="text-3xl sm:text-5xl font-black font-serif">
            Digital &amp; Campus Library
          </h1>
          <p className="text-sm sm:text-base text-slate-200 font-normal leading-relaxed">
            Empowering students and faculty through extensive physical collections, e-book portals, and high-speed research facilities.
          </p>
        </div>
      </section>

      {/* CORE LIBRARY FEATURES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Physical Collection */}
        <div className="rounded-xl border border-slate-200 bg-white p-8 space-y-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-[#002244]/10 p-3 text-[#002244]">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#002244] font-serif">Physical Campus Collection</h2>
              <span className="text-xs text-slate-500">On-campus reading &amp; textbook loaning</span>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            The OL-BRIGHT physical libraries offer dedicated reading spaces, quiet zones, and structured textbook lending services for all enrolled Degree and TVET students.
          </p>

          <div className="space-y-3 pt-2">
            {physicalItems.map((item, i) => (
              <div key={i} className="flex items-start gap-3 text-xs text-slate-700">
                <CheckCircle className="h-4 w-4 text-[#C59B27] shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Digital Library */}
        <div className="rounded-xl border border-slate-200 bg-white p-8 space-y-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-[#002244]/10 p-3 text-[#002244]">
              <Laptop className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#002244] font-serif">Digital E-Resource Portal</h2>
              <span className="text-xs text-slate-500">Online e-books &amp; journal databases</span>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Our digital repository connects students to thousands of open-access tech publications, computer programming guides, and Ethiopian academic databases.
          </p>

          <div className="space-y-3 pt-2">
            {digitalItems.map((item, i) => (
              <div key={i} className="flex items-start gap-3 text-xs text-slate-700">
                <CheckCircle className="h-4 w-4 text-[#C59B27] shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

      </section>

      {/* HOURS & RULES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-12 shadow-sm grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="space-y-3 lg:col-span-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#C59B27]">
              Library Services
            </span>
            <h2 className="text-2xl font-bold font-serif text-[#002244]">Opening Hours &amp; Access Policy</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              The library is open to all registered students, instructors, and research scholars possessing a valid OL-BRIGHT Student ID card.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
              <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 space-y-1">
                <span className="text-xs font-bold text-[#002244] flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-[#C59B27]" />
                  Monday – Friday
                </span>
                <p className="text-xs text-slate-600">8:00 AM – 8:00 PM (Regular &amp; Extension)</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 space-y-1">
                <span className="text-xs font-bold text-[#002244] flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-[#C59B27]" />
                  Saturday &amp; Sunday
                </span>
                <p className="text-xs text-slate-600">8:30 AM – 5:00 PM (Weekend Programs)</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#002244] p-6 text-white space-y-4 flex flex-col justify-between shadow-lg border-b-4 border-[#C59B27]">
            <div className="space-y-2">
              <h3 className="text-lg font-bold font-serif">Enrolled Student E-Library</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Log in to your student status portal or digital library account to access registered e-resources.
              </p>
            </div>
            <button
              onClick={() => onNavigate('STUDENT_LOOKUP')}
              className="w-full rounded-md bg-[#C59B27] hover:bg-amber-400 text-[#002244] py-2.5 text-xs font-black uppercase transition-colors flex items-center justify-center gap-2"
            >
              <span>Student Portal Access</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

    </div>
  );
};
