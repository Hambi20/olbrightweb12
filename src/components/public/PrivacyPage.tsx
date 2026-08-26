import React from 'react';
import { ShieldCheck, Lock, CheckCircle } from 'lucide-react';

interface PrivacyPageProps {
  onNavigate: (tab: any) => void;
}

export const PrivacyPage: React.FC<PrivacyPageProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-12 pb-12 bg-[#F8FAFC]">
      
      {/* HEADER BANNER */}
      <section className="relative overflow-hidden rounded-2xl bg-[#002244] border-b-4 border-[#C59B27] p-8 sm:p-14 text-white shadow-xl">
        <div className="relative z-10 space-y-4 max-w-3xl">
          <span className="inline-block rounded bg-[#C59B27] px-3 py-1 text-[10px] font-black uppercase text-[#002244]">
            Legal &amp; Governance
          </span>
          <h1 className="text-3xl sm:text-5xl font-black font-serif">
            Privacy Policy &amp; Terms
          </h1>
          <p className="text-sm sm:text-base text-slate-200 font-normal leading-relaxed">
            At OL-BRIGHT International College, your privacy and trust are paramount. Learn how we handle student data, application records, and digital portal usage.
          </p>
        </div>
      </section>

      {/* PRIVACY POLICY CONTENT */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-12 space-y-6 shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <ShieldCheck className="h-7 w-7 text-[#002244]" />
            <h2 className="text-2xl font-bold font-serif text-[#002244]">Privacy Policy</h2>
          </div>

          <div className="space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
            <p>
              When you register or submit an application on the OL-BRIGHT International College web application or Telegram portal, we collect essential student information including your full name, phone number, academic qualification transcripts, national ID details, and payment receipts.
            </p>
            <p>
              <strong className="text-[#002244]">Data Usage:</strong> This information is strictly utilized for academic enrolment evaluation, student ID generation, financial ledger accounting, grading administration, and regulatory reporting to the Ethiopian Ministry of Education and Education &amp; Training Authority (ETA).
            </p>
            <p>
              <strong className="text-[#002244]">Third-Party Protection:</strong> We do NOT sell, lease, or distribute student personal information to external commercial third parties. Data is shared exclusively with designated educational authorities as required by Ethiopian law.
            </p>
            <p>
              <strong className="text-[#002244]">Security Measures:</strong> Digital student records are safeguarded using encrypted database storage, strict role-based access control (RBAC), and secure server API channels.
            </p>
          </div>
        </div>
      </section>

      {/* TERMS AND CONDITIONS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-12 space-y-6 shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <Lock className="h-7 w-7 text-[#002244]" />
            <h2 className="text-2xl font-bold font-serif text-[#002244]">Terms and Conditions</h2>
          </div>

          <div className="space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
            <p>
              By accessing or using the OL-BRIGHT International College website, student portal, or Telegram WebApp, you agree to comply with the following institutional terms:
            </p>

            <ul className="space-y-2 pt-2">
              {[
                'All applicants must provide truthful and accurate academic documents and personal information during registration.',
                'All institutional trademarks, logo branding, curriculum materials, and website content belong to OL-BRIGHT International College.',
                'Misuse of student portals, uploading forged receipts, or attempting unauthorized system access will lead to immediate application cancellation and legal proceedings.',
                'Tuition and registration fees are subject to published college policies and campus regulations.',
              ].map((rule, idx) => (
                <li key={idx} className="flex items-start gap-3 text-xs text-slate-700">
                  <CheckCircle className="h-4 w-4 text-[#C59B27] shrink-0 mt-0.5" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* CONTACT FOR LEGAL INQUIRIES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-600 shadow-sm">
          For questions regarding privacy or data governance, email us at <strong className="text-[#002244]">olbrightcollege@gmail.com</strong> or call <strong className="text-[#002244]">+251 91 578 3741</strong>.
        </div>
      </section>

    </div>
  );
};
