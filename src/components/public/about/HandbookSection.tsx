import React from 'react';
import { BookOpen, Shield, Download, CheckCircle } from 'lucide-react';

export const HandbookSection: React.FC = () => {
  return (
    <section className="rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-900 via-[#002244] to-slate-950 p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C59B27]/20 border border-[#C59B27]/50 text-[#C59B27] font-black uppercase tracking-wider text-xs">
            <BookOpen className="w-3.5 h-3.5 text-[#C59B27]" />
            <span>OFFICIAL INSTITUTIONAL GUIDANCE</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-black font-serif text-white">
            THE OL-BRIGHT WAY — OUR CULTURE & PROFESSIONAL STANDARDS
          </h2>

          <p className="text-sm text-slate-200 leading-relaxed font-normal">
            Discover the fundamental principles that guide how we serve students, maintain academic integrity, solve challenges, lead with accountability, and continuously improve our institution across all campuses.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
              <CheckCircle className="w-4 h-4 text-[#C59B27] shrink-0" />
              <span>Student-Centered Service Delivery</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
              <CheckCircle className="w-4 h-4 text-[#C59B27] shrink-0" />
              <span>Zero-Tolerance Academic Integrity</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
              <CheckCircle className="w-4 h-4 text-[#C59B27] shrink-0" />
              <span>Personal Accountability & Ownership</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
              <CheckCircle className="w-4 h-4 text-[#C59B27] shrink-0" />
              <span>Unified Institutional Culture</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col justify-center items-center p-6 rounded-2xl bg-[#001730] border border-[#C59B27]/40 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#002244] border border-[#C59B27]/50 flex items-center justify-center text-[#C59B27] shadow-inner">
            <Shield className="w-7 h-7" />
          </div>

          <h3 className="text-base font-black font-serif text-white">
            Institutional Handbook Summary
          </h3>

          <p className="text-xs text-slate-300 leading-relaxed">
            Public overview of professional standards, student ethics, and administrative responsibilities.
          </p>

          <div className="w-full pt-2 space-y-2">
            <a
              href="#the-olbright-way"
              className="w-full rounded-xl bg-[#C59B27] hover:bg-[#b08920] text-[#002244] font-black py-3 px-4 text-xs uppercase transition-all shadow-md flex items-center justify-center gap-2 min-h-[44px]"
            >
              <BookOpen className="w-4 h-4" />
              <span>READ STANDARDS ONLINE</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
